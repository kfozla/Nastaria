import { useMemo } from "react";
import {
  addDays,
  normalizePriceRanges,
  getDailyPriceInfo,
  rangesOverlap,
} from "@/utils/emlakCalendar";

export function getNights(start, end) {
  if (!start || !end || start >= end) return 0;
  const from = Date.parse(`${start}T00:00:00Z`);
  const to = Date.parse(`${end}T00:00:00Z`);
  return Math.round((to - from) / 86400000);
}

export const roundMoney = (value) =>
  Math.round((value + Number.EPSILON) * 100) / 100;

export function useRezervasyonHesabi({
  form,
  discount,
  blokeler,
  fiyatlar,
  takvimIndirimleri,
  takvimLoaded,
  currentVilla,
}) {
  const nights = getNights(form.girisTarihi, form.cikisTarihi);
  const minimumKonaklama = Number(currentVilla?.minimumKonaklamaSuresi ?? 1);
  const minimumTemizlik = Number(currentVilla?.minimumKonaklamaTemizlik ?? 0);
  const temizlikUcreti = Number(currentVilla?.temizlikUcreti ?? 0);
  const uygulanacakTemizlikUcreti =
    currentVilla &&
    minimumTemizlik > 0 &&
    nights > 0 &&
    nights < minimumTemizlik
      ? temizlikUcreti
      : 0;
  const minimumKonaklamaUygun = nights >= minimumKonaklama;
  const priceRanges = useMemo(() => normalizePriceRanges(fiyatlar), [fiyatlar]);
  const dateConflict = useMemo(() => {
    if (
      !takvimLoaded ||
      !form.girisTarihi ||
      !form.cikisTarihi ||
      nights <= 0
    ) {
      return false;
    }
    return blokeler.some((block) =>
      rangesOverlap(
        form.girisTarihi,
        form.cikisTarihi,
        String(block.baslangicTarihi).slice(0, 10),
        String(block.bitisTarihi).slice(0, 10),
      ),
    );
  }, [blokeler, form.girisTarihi, form.cikisTarihi, nights, takvimLoaded]);
  // İndirim öncesi gecelik fiyatları tek tek hesapla.
  // Backend de her geceyi [giriş, çıkış) aralığında hesaplıyor.
  const priceSummary = useMemo(() => {
    if (!takvimLoaded || nights <= 0) {
      return {
        total: null,
        originalTotal: null,
        calendarDiscountTotal: 0,
        discountedNights: 0,
        valid: false,
        missing: [],
      };
    }

    let originalTotal = 0;
    let discountedTotal = 0;
    let discountedNights = 0;
    const missing = [];

    for (
      let day = form.girisTarihi;
      day < form.cikisTarihi;
      day = addDays(day, 1)
    ) {
      const info = getDailyPriceInfo(day, priceRanges);
      if (info.conflict || info.price == null) {
        missing.push(day);
        continue;
      }

      const normalNightPrice = Number(info.price);
      if (!Number.isFinite(normalNightPrice) || normalNightPrice < 0) {
        missing.push(day);
        continue;
      }

      const matchingDiscounts = takvimIndirimleri.filter((item) => {
        const start = String(item.baslangicTarihi ?? "").slice(0, 10);
        const end = String(item.bitisTarihi ?? "").slice(0, 10);
        return start <= day && day < end;
      });

      // İndirimlerin çakışması veya geçersiz yüzde sessizce geçilmez.
      if (matchingDiscounts.length > 1) {
        missing.push(day);
        continue;
      }

      let nightlyPrice = normalNightPrice;
      if (matchingDiscounts.length === 1) {
        const percent = Number(matchingDiscounts[0].indirimYuzdesi);
        if (!Number.isFinite(percent) || percent < 0 || percent > 100) {
          missing.push(day);
          continue;
        }
        // Backend: Math.Round(..., 2, AwayFromZero), pozitif para tutarları.
        nightlyPrice = roundMoney((normalNightPrice * (100 - percent)) / 100);
        discountedNights += 1;
      }

      originalTotal += normalNightPrice;
      discountedTotal += nightlyPrice;
    }

    const valid = missing.length === 0;
    return {
      total: valid ? roundMoney(discountedTotal) : null,
      originalTotal: valid ? roundMoney(originalTotal) : null,
      calendarDiscountTotal: valid
        ? roundMoney(originalTotal - discountedTotal)
        : 0,
      discountedNights: valid ? discountedNights : 0,
      valid,
      missing,
    };
  }, [
    takvimLoaded,
    nights,
    form.girisTarihi,
    form.cikisTarihi,
    priceRanges,
    takvimIndirimleri,
  ]);
  const hasarDepozitosu = Number(currentVilla?.hasarDepozitosu ?? 0);

  // Bu hesaplama yalnızca önizleme içindir. Kesin tutarlar backend'de hesaplanır.
  // Backend: ev sahibi % brüt konaklamadan, acente % brüt komisyondan düşer.
  const brutKonaklama = priceSummary.valid ? priceSummary.total : 0;
  const komisyonOrani = Number(currentVilla?.komisyonOrani);
  const validCommission =
    Number.isFinite(komisyonOrani) &&
    komisyonOrani >= 0 &&
    komisyonOrani <= 100;
  const bazKomisyon = validCommission
    ? roundMoney((brutKonaklama * komisyonOrani) / 100)
    : 0;
  const evSahibiPayLimiti = Math.max(0, brutKonaklama - bazKomisyon);

  const genelMod = discount.indirimModu === "genel";
  const genelDeger = Number(discount.genelIndirimDegeri);
  const evDeger = Number(discount.evSahibiIndirimDegeri);
  const acenteDeger = Number(discount.acenteIndirimDegeri);

  // Genel indirimden SONRA komisyon, indirimli fiyat üzerinden yeniden hesaplanır.
  const genelIndirim =
    genelMod && discount.genelIndirimTipi === 1
      ? roundMoney((brutKonaklama * genelDeger) / 100)
      : genelMod && discount.genelIndirimTipi === 2
        ? roundMoney(genelDeger)
        : 0;

  // Pay bazlı indirimler genel indirim ile aynı anda uygulanmaz.
  const evSahibiIndirimi =
    !genelMod && discount.evSahibiIndirimTipi === 1
      ? roundMoney((brutKonaklama * evDeger) / 100)
      : !genelMod && discount.evSahibiIndirimTipi === 2
        ? roundMoney(evDeger)
        : 0;
  const acenteIndirimi =
    !genelMod && discount.acenteIndirimTipi === 1
      ? roundMoney((bazKomisyon * acenteDeger) / 100)
      : !genelMod && discount.acenteIndirimTipi === 2
        ? roundMoney(acenteDeger)
        : 0;

  const indirimHatasi = (() => {
    if (genelMod) {
      if (
        discount.genelIndirimTipi !== 0 &&
        (!Number.isFinite(genelDeger) || genelDeger < 0)
      )
        return "Genel indirim değeri geçersiz.";
      if (discount.genelIndirimTipi === 1 && genelDeger > 100)
        return "Genel indirim yüzdesi %100'ü geçemez.";
      if (genelIndirim > brutKonaklama)
        return "Genel indirim konaklama tutarını aşamaz.";
      if (discount.genelIndirimTipi !== 0 && !validCommission)
        return "Komisyon oranı okunamadı; genel indirim hesaplanamıyor.";
    } else {
      if (
        discount.evSahibiIndirimTipi !== 0 &&
        (!Number.isFinite(evDeger) || evDeger < 0)
      )
        return "Ev sahibi indirim değeri geçersiz.";
      if (
        discount.acenteIndirimTipi !== 0 &&
        (!Number.isFinite(acenteDeger) || acenteDeger < 0)
      )
        return "Acente indirim değeri geçersiz.";
      if (discount.evSahibiIndirimTipi === 1 && evDeger > 100)
        return "Ev sahibi yüzdesi %100'ü geçemez.";
      if (discount.acenteIndirimTipi === 1 && acenteDeger > 100)
        return "Acente yüzdesi %100'ü geçemez.";
      if (
        (discount.evSahibiIndirimTipi !== 0 ||
          discount.acenteIndirimTipi !== 0) &&
        !validCommission
      )
        return "Villa komisyon oranı okunamadı; indirim hesabı doğrulanamıyor.";
      if (
        discount.evSahibiIndirimTipi !== 0 &&
        evSahibiIndirimi > evSahibiPayLimiti
      )
        return "Ev sahibi indirimi ev sahibinin payını aşamaz.";
      if (discount.acenteIndirimTipi !== 0 && acenteIndirimi > bazKomisyon)
        return "Acente indirimi mevcut komisyonu aşamaz.";
    }
    return "";
  })();

  const toplamIndirim = roundMoney(
    genelIndirim + evSahibiIndirimi + acenteIndirimi,
  );
  const netKonaklama = roundMoney(brutKonaklama - toplamIndirim);
  const netKomisyon = genelMod
    ? roundMoney((netKonaklama * komisyonOrani) / 100)
    : roundMoney(bazKomisyon - acenteIndirimi);
  const netEvSahibiPayi = roundMoney(netKonaklama - netKomisyon);
  const netTemizlik = discount.temizlikUcretiAlinsin
    ? uygulanacakTemizlikUcreti
    : 0;
  const toplamRezervasyonTutari = priceSummary.valid
    ? roundMoney(netKonaklama + netTemizlik)
    : null;
  const hasDiscountChanges =
    (genelMod
      ? discount.genelIndirimTipi !== 0
      : discount.evSahibiIndirimTipi !== 0 ||
        discount.acenteIndirimTipi !== 0) || !discount.temizlikUcretiAlinsin;

  return {
    nights,
    minimumKonaklama,
    minimumTemizlik,
    uygulanacakTemizlikUcreti,
    minimumKonaklamaUygun,
    dateConflict,
    priceSummary,
    hasarDepozitosu,
    brutKonaklama,
    komisyonOrani,
    validCommission,
    bazKomisyon,
    genelMod,
    genelDeger,
    evDeger,
    acenteDeger,
    genelIndirim,
    evSahibiIndirimi,
    acenteIndirimi,
    indirimHatasi,
    toplamIndirim,
    netKonaklama,
    netKomisyon,
    netEvSahibiPayi,
    netTemizlik,
    toplamRezervasyonTutari,
    hasDiscountChanges,
  };
}
