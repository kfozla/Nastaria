import { Wallet, Tags } from "lucide-react";
import { formatPrice } from "@/utils/emlakCalendar";
import { getVillaName } from "@/components/rezervasyon/form/formAlanlari";

export function FiyatOzeti({
  currentVilla,
  form,
  saving,
  setDiscountOpen,
  discount,
  takvimLoaded,
  hesap,
}) {
  const {
    nights,
    priceSummary,
    genelIndirim,
    evSahibiIndirimi,
    acenteIndirimi,
    hasDiscountChanges,
    netKonaklama,
    uygulanacakTemizlikUcreti,
    netTemizlik,
    minimumTemizlik,
    toplamRezervasyonTutari,
    indirimHatasi,
    hasarDepozitosu,
  } = hesap;
  return (
    <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      <div className="flex items-center gap-3 border-b border-slate-100 p-5 sm:p-6">
        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
          <Wallet size={21} />
        </div>
        <div>
          <h2 className="text-base font-bold text-slate-900">
            Fiyat ve Rezervasyon Özeti
          </h2>
          <p className="mt-1 text-xs text-slate-500">
            Takvim ve rezervasyon indirimleri dahil tahmini tutar
          </p>
        </div>
      </div>
      <div className="space-y-4 p-5 sm:p-6">
        <div className="flex justify-between gap-3 text-sm">
          <span className="text-slate-500">Seçilen emlak</span>
          <span className="font-semibold text-slate-800">
            {currentVilla ? getVillaName(currentVilla) : "—"}
          </span>
        </div>
        <div className="flex justify-between gap-3 text-sm">
          <span className="text-slate-500">Gece sayısı</span>
          <span className="font-semibold text-slate-800">
            {nights > 0 ? `${nights} gece` : "—"}
          </span>
        </div>
        <div className="flex justify-between gap-3 text-sm">
          <span className="text-slate-500">Kişi sayısı</span>
          <span className="font-semibold text-slate-800">
            {form.kisiSayisi || "—"}
          </span>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
          <div>
            <p className="text-sm font-semibold text-slate-800">
              Fiyat düzenlemeleri
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Genel indirim, pay bazlı indirimler ve temizlik ücreti
            </p>
          </div>
          <button
            type="button"
            disabled={!priceSummary.valid || saving || !currentVilla}
            onClick={() => setDiscountOpen(true)}
            className="inline-flex h-10 items-center gap-2 rounded-xl border border-blue-200 bg-blue-50 px-4 text-sm font-semibold text-blue-700 hover:bg-blue-100 disabled:opacity-50"
          >
            <Tags size={17} /> Fiyatı Düzenle
          </button>
        </div>
        <div className="space-y-3">
          <div className="flex items-center justify-between gap-3">
            <span className="text-sm text-slate-600">
              {priceSummary.calendarDiscountTotal > 0
                ? "İndirimsiz Konaklama Bedeli"
                : "Konaklama Bedeli"}
            </span>
            <span className="text-sm font-semibold text-slate-800">
              {priceSummary.valid
                ? formatPrice(priceSummary.originalTotal)
                : "—"}
            </span>
          </div>

          {priceSummary.valid && priceSummary.calendarDiscountTotal > 0 && (
            <>
              <div className="flex justify-between gap-3 text-sm">
                <span className="text-emerald-700">
                  Takvim indirimi ({priceSummary.discountedNights} gece)
                </span>
                <span className="font-semibold text-emerald-700">
                  −{formatPrice(priceSummary.calendarDiscountTotal)}
                </span>
              </div>
              <div className="flex justify-between gap-3 text-sm">
                <span className="text-slate-600">
                  Takvim İndirimli Konaklama
                </span>
                <span className="font-semibold text-slate-800">
                  {formatPrice(priceSummary.total)}
                </span>
              </div>
            </>
          )}

          {priceSummary.valid && genelIndirim > 0 && (
            <div className="flex justify-between gap-3 text-sm">
              <span className="text-emerald-700">Genel indirim</span>
              <span className="font-semibold text-emerald-700">
                −{formatPrice(genelIndirim)}
              </span>
            </div>
          )}
          {priceSummary.valid && evSahibiIndirimi > 0 && (
            <div className="flex justify-between gap-3 text-sm">
              <span className="text-emerald-700">Ev sahibi indirimi</span>
              <span className="font-semibold text-emerald-700">
                −{formatPrice(evSahibiIndirimi)}
              </span>
            </div>
          )}
          {priceSummary.valid && acenteIndirimi > 0 && (
            <div className="flex justify-between gap-3 text-sm">
              <span className="text-emerald-700">Acente indirimi</span>
              <span className="font-semibold text-emerald-700">
                −{formatPrice(acenteIndirimi)}
              </span>
            </div>
          )}
          {priceSummary.valid && hasDiscountChanges && (
            <div className="flex justify-between gap-3 text-sm">
              <span className="text-slate-500">İndirim sonrası konaklama</span>
              <span className="font-semibold text-slate-800">
                {formatPrice(netKonaklama)}
              </span>
            </div>
          )}
          {priceSummary.valid &&
            !discount.temizlikUcretiAlinsin &&
            uygulanacakTemizlikUcreti > 0 && (
              <div className="flex justify-between gap-3 text-sm">
                <span className="text-emerald-700">
                  Temizlik ücreti kaldırıldı
                </span>
                <span className="font-semibold text-emerald-700">0 TL</span>
              </div>
            )}

          {priceSummary.valid && netTemizlik > 0 && (
            <div className="flex items-center justify-between gap-3">
              <div>
                <span className="text-sm text-slate-600">Temizlik Ücreti</span>
                <p className="mt-0.5 text-xs text-slate-400">
                  {minimumTemizlik} geceden kısa konaklamalara uygulanır.
                </p>
              </div>
              <span className="text-sm font-semibold text-slate-800">
                {formatPrice(netTemizlik)}
              </span>
            </div>
          )}

          <div className="flex items-center justify-between gap-3 border-t border-slate-100 pt-4">
            <span className="text-sm font-bold text-slate-800">
              Toplam Rezervasyon Tutarı
            </span>
            <span className="text-2xl font-bold text-blue-600">
              {toplamRezervasyonTutari !== null
                ? formatPrice(toplamRezervasyonTutari)
                : "—"}
            </span>
          </div>

          {indirimHatasi && (
            <p role="alert" className="text-sm font-medium text-red-600">
              {indirimHatasi}
            </p>
          )}
          {nights > 0 && takvimLoaded && !priceSummary.valid && (
            <p className="mt-3 text-xs text-red-600">
              Seçilen tarihlerde fiyatı eksik, çakışan veya geçersiz indirim
              bulunan günler var. Fiyat ve takvim indirim kayıtlarını kontrol
              ediniz.
            </p>
          )}

          {/* HASAR DEPOZİTOSU */}
          {hasarDepozitosu > 0 && (
            <div className="mt-5 rounded-xl border border-amber-200 bg-amber-50 p-4">
              <div className="flex items-start gap-3">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-amber-100 text-amber-700">
                  <Wallet size={18} />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-sm font-semibold text-amber-900">
                      Hasar Depozitosu
                    </span>
                    <span className="text-lg font-bold text-amber-900">
                      {formatPrice(hasarDepozitosu)}
                    </span>
                  </div>
                  <p className="mt-2 text-xs leading-5 text-amber-800">
                    Bu tutar konaklama ücretine dahil değildir. Misafirden giriş
                    sırasında nakit olarak tahsil edilir. Çıkışta yapılan hasar
                    kontrolünün ardından, herhangi bir hasar veya eksik
                    bulunmaması durumunda iade edilir.
                  </p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    <span className="rounded-md bg-white px-2.5 py-1 text-xs font-medium text-amber-800">
                      Girişte nakit tahsilat
                    </span>
                    <span className="rounded-md bg-white px-2.5 py-1 text-xs font-medium text-amber-800">
                      Konaklama toplamına dahil değil
                    </span>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
        <div className="rounded-xl bg-slate-50 p-4">
          <p className="text-xs leading-5 text-slate-500">
            Rezervasyon <strong>Beklemede</strong> durumuyla oluşturulacaktır.
            Onaylandığında backend otomatik bloke kaydı oluşturacak ve takvim
            ilgili geceleri kapatacaktır. Toplam fiyatın kesin değeri backend
            tarafından hesaplanır.
          </p>
        </div>
      </div>
    </section>
  );
}
