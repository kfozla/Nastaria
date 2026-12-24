"use client";

import { initialDiscount } from "@/components/rezervasyon/form/formAlanlari";
import { KonaklamaBilgileri } from "@/components/rezervasyon/form/KonaklamaBilgileri";
import { MusteriBilgileri } from "@/components/rezervasyon/form/MusteriBilgileri";
import { FiyatOzeti } from "@/components/rezervasyon/form/FiyatOzeti";
import { RezervasyonIndirimModal } from "@/components/rezervasyon/form/RezervasyonIndirimModal";
import { MinimumSureOnayi } from "@/components/rezervasyon/form/MinimumSureOnayi";
import { useRezervasyonHesabi } from "@/components/rezervasyon/form/useRezervasyonHesabi";
import { useEffect, useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { useRouter } from "next/navigation";
import { ArrowLeft, Save, Loader2, AlertCircle } from "lucide-react";
import { createRezervasyon } from "@/app/services/rezervasyon.service";
import { getEmlakIndirimleri } from "@/app/services/emlakIndirim.service";
import {
  getTakvimBlokeleri,
  getTakvimFiyatlari,
  takvimApiError,
} from "@/app/services/emlakTakvim.service";
import { getEmlakById } from "@/app/services/emlak.service";
import { todayISO } from "@/utils/emlakCalendar";

const initialForm = {
  girisTarihi: "",
  cikisTarihi: "",
  kisiSayisi: "2",
  musteriAd: "",
  musteriSoyad: "",
  telefon: "",
  email: "",
};

export default function RezervasyonForm() {
  const router = useRouter();
  const [form, setForm] = useState(initialForm);
  const [discount, setDiscount] = useState(initialDiscount);
  const [discountOpen, setDiscountOpen] = useState(false);
  // EmlakSearch React Hook Form üzerinden sadece villa ID'sini yönetir.
  const { control: emlakControl } = useForm({
    defaultValues: { emlakId: null },
  });
  const selectedEmlakId = useWatch({ control: emlakControl, name: "emlakId" });
  const [selectedVilla, setSelectedVilla] = useState(null);
  const [blokeler, setBlokeler] = useState([]);
  const [fiyatlar, setFiyatlar] = useState([]);
  const [takvimIndirimleri, setTakvimIndirimleri] = useState([]);
  const [loadingEmlak, setLoadingEmlak] = useState(false);
  const [loadingTakvim, setLoadingTakvim] = useState(false);
  const [takvimLoaded, setTakvimLoaded] = useState(false);
  const [saving, setSaving] = useState(false);
  const [showMinimumConfirm, setShowMinimumConfirm] = useState(false);
  const [error, setError] = useState("");
  const today = todayISO();
  const update = (key, value) => {
    setForm((current) => ({
      ...current,
      [key]: value,
      ...(key === "girisTarihi" && current.cikisTarihi <= value
        ? { cikisTarihi: "" }
        : {}),
    }));
    setError("");
    setShowMinimumConfirm(false);
  };
  // Yeni villa için ilk çizimde önceki seçimden kalan fiyat ve indirimleri temizle.
  const [previousVillaId, setPreviousVillaId] = useState(selectedEmlakId);
  if (previousVillaId !== selectedEmlakId) {
    setPreviousVillaId(selectedEmlakId);
    setSelectedVilla(null);
    setBlokeler([]);
    setFiyatlar([]);
    setTakvimIndirimleri([]);
    setTakvimLoaded(false);
    setLoadingEmlak(Boolean(selectedEmlakId));
    setLoadingTakvim(Boolean(selectedEmlakId));
    setDiscount({ ...initialDiscount });
    setDiscountOpen(false);
    setShowMinimumConfirm(false);
    if (selectedEmlakId) setError("");
  }

  useEffect(() => {
    if (!selectedEmlakId) return;
    let active = true;
    getEmlakById(selectedEmlakId)
      .then((villa) => {
        if (!active) return;
        if (villa?.isDeleted) {
          throw new Error("Seçilen villa artık kullanılamıyor.");
        }
        setSelectedVilla(villa);
      })
      .catch((err) => {
        if (!active) return;
        setSelectedVilla(null);
        setError(err?.message || "Seçilen villa yüklenemedi.");
      })
      .finally(() => {
        if (active) setLoadingEmlak(false);
      });
    return () => {
      active = false;
    };
  }, [selectedEmlakId]);
  // Seçilen emlağın fiyat, indirim ve bloke kayıtlarını birlikte yükle.
  useEffect(() => {
    if (!selectedEmlakId) return;
    let active = true;
    async function loadTakvim() {
      try {
        // Başarısız indirim isteğinde normal fiyatı doğruymuş gibi göstermeyelim.
        const [blocks, prices, discounts] = await Promise.all([
          getTakvimBlokeleri(selectedEmlakId),
          getTakvimFiyatlari(selectedEmlakId),
          getEmlakIndirimleri(selectedEmlakId),
        ]);
        if (!active) return;
        if (!Array.isArray(discounts)) {
          throw new Error(
            "Takvim indirimleri beklenen liste biçiminde gelmedi.",
          );
        }
        setBlokeler(blocks);
        setFiyatlar(prices);
        setTakvimIndirimleri(discounts);
        setTakvimLoaded(true);
      } catch (err) {
        if (active) setError(takvimApiError(err));
      } finally {
        if (active) setLoadingTakvim(false);
      }
    }
    loadTakvim();
    return () => {
      active = false;
    };
  }, [selectedEmlakId]);
  // Önceki villanın kapasitesini yeni seçimde kullanmayalım.
  const currentVilla =
    selectedVilla && Number(selectedVilla.id) === Number(selectedEmlakId)
      ? selectedVilla
      : null;
  const hesap = useRezervasyonHesabi({
    form,
    discount,
    blokeler,
    fiyatlar,
    takvimIndirimleri,
    takvimLoaded,
    currentVilla,
  });
  const {
    nights,
    minimumKonaklamaUygun,
    dateConflict,
    priceSummary,
    genelMod,
    genelDeger,
    evDeger,
    acenteDeger,
    indirimHatasi,
  } = hesap;
  const updateDiscount = (key, value) => {
    setDiscount((previous) => ({ ...previous, [key]: value }));
    setError("");
  };

  const capacity = Number(currentVilla?.kapasite ?? currentVilla?.Kapasite);
  const capacityExceeded =
    currentVilla &&
    Number.isFinite(capacity) &&
    Number(form.kisiSayisi) > capacity;
  const invalidDates =
    !form.girisTarihi ||
    !form.cikisTarihi ||
    form.girisTarihi < today ||
    nights <= 0;
  const minimumAltinda = Boolean(
    currentVilla && nights > 0 && !minimumKonaklamaUygun,
  );
  // Minimum gece eksikliği tek başına kaydetmeyi engellemez; ikinci onay açılır.
  const canSave =
    !saving &&
    !loadingEmlak &&
    !loadingTakvim &&
    takvimLoaded &&
    selectedEmlakId &&
    currentVilla &&
    !invalidDates &&
    !dateConflict &&
    priceSummary.valid &&
    !indirimHatasi &&
    !capacityExceeded &&
    Number.isInteger(Number(form.kisiSayisi)) &&
    Number(form.kisiSayisi) > 0 &&
    form.musteriAd.trim() &&
    form.musteriSoyad.trim() &&
    form.telefon.trim();
  async function submitReservation(minimumSureIstisnasiOnaylandi = false) {
    if (!canSave || saving) return;
    // Onay verilmediyse kısa rezervasyonu doğrudan API'ye yollama.
    if (minimumAltinda && !minimumSureIstisnasiOnaylandi) {
      setShowMinimumConfirm(true);
      return;
    }

    setSaving(true);
    setError("");
    try {
      await createRezervasyon({
        emlakId: Number(selectedEmlakId),
        girisTarihi: form.girisTarihi,
        cikisTarihi: form.cikisTarihi,
        kisiSayisi: Number(form.kisiSayisi),
        musteriAd: form.musteriAd.trim(),
        musteriSoyad: form.musteriSoyad.trim(),
        telefon: form.telefon.trim(),
        email: form.email.trim() || null,
        genelIndirimTipi: genelMod ? discount.genelIndirimTipi : 0,
        genelIndirimDegeri:
          genelMod && discount.genelIndirimTipi !== 0 ? genelDeger : 0,
        evSahibiIndirimTipi: genelMod ? 0 : discount.evSahibiIndirimTipi,
        evSahibiIndirimDegeri:
          genelMod || discount.evSahibiIndirimTipi === 0 ? 0 : evDeger,
        acenteIndirimTipi: genelMod ? 0 : discount.acenteIndirimTipi,
        acenteIndirimDegeri:
          genelMod || discount.acenteIndirimTipi === 0 ? 0 : acenteDeger,
        temizlikUcretiAlinsin: discount.temizlikUcretiAlinsin,
        minimumSureIstisnasiOnaylandi: Boolean(
          minimumAltinda && minimumSureIstisnasiOnaylandi,
        ),
      });
      setShowMinimumConfirm(false);
      router.push("/rezervasyonlar");
      router.refresh();
    } catch (err) {
      setShowMinimumConfirm(false);
      setError(takvimApiError(err));
    } finally {
      setSaving(false);
    }
  }

  function handleSubmit(event) {
    event.preventDefault();
    if (!canSave) return;
    if (minimumAltinda) {
      setShowMinimumConfirm(true);
      return;
    }
    void submitReservation(false);
  }

  useEffect(() => {
    if (!showMinimumConfirm) return;
    const onKeyDown = (event) => {
      if (event.key === "Escape" && !saving) setShowMinimumConfirm(false);
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [showMinimumConfirm, saving]);
  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <KonaklamaBilgileri
        hesap={hesap}
        emlakControl={emlakControl}
        saving={saving}
        currentVilla={currentVilla}
        capacity={capacity}
        today={today}
        form={form}
        update={update}
        selectedEmlakId={selectedEmlakId}
        loadingTakvim={loadingTakvim}
        takvimLoaded={takvimLoaded}
        invalidDates={invalidDates}
        capacityExceeded={capacityExceeded}
      />
      <MusteriBilgileri form={form} update={update} />
      <FiyatOzeti
        hesap={hesap}
        currentVilla={currentVilla}
        form={form}
        saving={saving}
        setDiscountOpen={setDiscountOpen}
        discount={discount}
        takvimLoaded={takvimLoaded}
      />
      {error && (
        <div
          role="alert"
          className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
        >
          <AlertCircle size={19} className="mt-0.5 shrink-0" />
          <span>{error}</span>
        </div>
      )}
      <div className="flex flex-wrap items-center justify-end gap-3">
        <button
          type="button"
          onClick={() => router.push("/rezervasyonlar")}
          disabled={saving}
          className="inline-flex h-11 items-center gap-2 rounded-xl border border-slate-200 bg-white px-5 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
        >
          <ArrowLeft size={17} />
          Vazgeç
        </button>
        <button
          type="submit"
          disabled={!canSave}
          className="inline-flex h-11 items-center gap-2 rounded-xl bg-blue-600 px-6 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {saving ? (
            <Loader2 size={18} className="animate-spin" />
          ) : (
            <Save size={18} />
          )}
          {saving ? "Kaydediliyor..." : "Rezervasyon Oluştur"}
        </button>
      </div>

      {/* Finans düzenlemeleri: forma bağlıdır, API'ye yalnızca onaylı alanlar gönderilir. */}
      {discountOpen && (
        <RezervasyonIndirimModal
          hesap={hesap}
          saving={saving}
          setDiscountOpen={setDiscountOpen}
          updateDiscount={updateDiscount}
          discount={discount}
          setDiscount={setDiscount}
        />
      )}

      {/* Minimum konaklama istisnası: yalnızca açık onayla kaydet. */}
      {showMinimumConfirm && minimumAltinda && (
        <MinimumSureOnayi
          hesap={hesap}
          saving={saving}
          setShowMinimumConfirm={setShowMinimumConfirm}
          currentVilla={currentVilla}
          form={form}
          canSave={canSave}
          submitReservation={submitReservation}
        />
      )}
    </form>
  );
}
