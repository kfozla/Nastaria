import {
  House,
  CalendarDays,
  Users,
  Loader2,
  AlertCircle,
  AlertTriangle,
  CheckCircle2,
  Info,
} from "lucide-react";
import EmlakSearch from "@/components/emlak/emlakSearch";
import { addDays } from "@/utils/emlakCalendar";
import {
  inputClass,
  labelClass,
} from "@/components/rezervasyon/form/formAlanlari";

export function KonaklamaBilgileri({
  emlakControl,
  saving,
  currentVilla,
  capacity,
  today,
  form,
  update,
  selectedEmlakId,
  loadingTakvim,
  takvimLoaded,
  invalidDates,
  capacityExceeded,
  hesap,
}) {
  const { nights, dateConflict, minimumKonaklamaUygun, minimumKonaklama } =
    hesap;
  return (
    <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      <div className="flex items-center gap-3 border-b border-slate-100 p-5 sm:p-6">
        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
          <House size={21} />
        </div>
        <div>
          <h2 className="text-base font-bold text-slate-900">
            Konaklama Bilgileri
          </h2>
          <p className="mt-1 text-xs text-slate-500">
            Emlak, konaklama tarihleri ve misafir sayısı
          </p>
        </div>
      </div>
      <div className="space-y-5 p-5 sm:p-6">
        <div>
          <label className={labelClass}>
            Emlak <span className="text-red-500">*</span>
          </label>
          <EmlakSearch
            control={emlakControl}
            name="emlakId"
            disabled={saving}
          />
          {currentVilla && (
            <p className="mt-2 flex items-center gap-1.5 text-xs text-slate-500">
              <Users size={14} />
              Kapasite: {capacity || "Belirtilmemiş"} kişi
            </p>
          )}
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="rez-giris" className={labelClass}>
              Giriş Tarihi <span className="text-red-500">*</span>
            </label>
            <input
              id="rez-giris"
              type="date"
              required
              min={today}
              value={form.girisTarihi}
              onChange={(e) => update("girisTarihi", e.target.value)}
              className={inputClass}
            />
          </div>
          <div>
            <label htmlFor="rez-cikis" className={labelClass}>
              Çıkış Tarihi <span className="text-red-500">*</span>
            </label>
            <input
              id="rez-cikis"
              type="date"
              required
              min={form.girisTarihi ? addDays(form.girisTarihi, 1) : today}
              value={form.cikisTarihi}
              onChange={(e) => update("cikisTarihi", e.target.value)}
              className={inputClass}
            />
          </div>
          <div>
            <label htmlFor="rez-kisi" className={labelClass}>
              Kişi Sayısı <span className="text-red-500">*</span>
            </label>
            <input
              id="rez-kisi"
              type="number"
              min="1"
              max={
                Number.isFinite(capacity) && capacity > 0 ? capacity : undefined
              }
              step="1"
              required
              value={form.kisiSayisi}
              onChange={(e) => update("kisiSayisi", e.target.value)}
              className={inputClass}
            />
          </div>
          <div>
            <label className={labelClass}>Konaklama Süresi</label>
            <div className="flex h-11 items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-4 text-sm font-semibold text-slate-700">
              <CalendarDays size={17} className="text-blue-600" />
              {nights > 0 ? `${nights} gece` : "—"}
            </div>
          </div>
        </div>
        {selectedEmlakId && (
          <div
            className={`flex items-start gap-3 rounded-xl p-4 ${
              loadingTakvim || !takvimLoaded
                ? "bg-slate-50 text-slate-600"
                : dateConflict
                  ? "bg-red-50 text-red-700"
                  : !invalidDates
                    ? "bg-emerald-50 text-emerald-700"
                    : "bg-blue-50 text-blue-700"
            }`}
          >
            {loadingTakvim ? (
              <Loader2 size={18} className="mt-0.5 animate-spin" />
            ) : dateConflict ? (
              <AlertCircle size={18} className="mt-0.5 shrink-0" />
            ) : !invalidDates && takvimLoaded ? (
              <CheckCircle2 size={18} className="mt-0.5 shrink-0" />
            ) : (
              <Info size={18} className="mt-0.5 shrink-0" />
            )}
            <div>
              <p className="text-sm font-bold">
                {loadingTakvim
                  ? "Takvim kontrol ediliyor..."
                  : !takvimLoaded
                    ? "Takvim bilgileri alınamadı"
                    : invalidDates
                      ? "Konaklama tarihlerini seçiniz"
                      : dateConflict
                        ? "Seçilen tarihler bloke edilmiş"
                        : "Seçilen tarihler müsait görünüyor"}
              </p>
              <p className="mt-1 text-xs leading-5">
                {dateConflict
                  ? "Bu aralıkta manuel veya rezervasyon kaynaklı bloke bulunuyor."
                  : "Kesin müsaitlik kontrolü rezervasyon kaydedilirken backend tarafından yapılır."}
              </p>
            </div>
          </div>
        )}
        {capacityExceeded && (
          <p className="text-xs font-medium text-red-600">
            Kişi sayısı emlak kapasitesini aşıyor.
          </p>
        )}

        {currentVilla && nights > 0 && !minimumKonaklamaUygun && (
          <div className="flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm text-amber-800">
            <AlertTriangle size={18} className="mt-0.5 shrink-0" />
            <p>
              Bu emlak için minimum konaklama süresi{" "}
              <strong>{minimumKonaklama} gece</strong>. Seçtiğiniz konaklama{" "}
              <strong>{nights} gece</strong>. Rezervasyonu oluştururken ek onay
              vermeniz istenecek.
            </p>
          </div>
        )}
      </div>
    </section>
  );
}
