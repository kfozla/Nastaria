import { Loader2, AlertTriangle, X, CheckCircle2 } from "lucide-react";
import { getVillaName } from "@/components/rezervasyon/form/formAlanlari";

export function MinimumSureOnayi({
  saving,
  setShowMinimumConfirm,
  currentVilla,
  form,
  canSave,
  submitReservation,
  hesap,
}) {
  const { minimumKonaklama, nights } = hesap;
  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/60 p-4"
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !saving) {
          setShowMinimumConfirm(false);
        }
      }}
    >
      <div
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="minimum-uyari-baslik"
        aria-describedby="minimum-uyari-aciklama"
        className="w-full max-w-md rounded-2xl border border-amber-200 bg-white p-5 shadow-2xl sm:p-6"
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-amber-100 text-amber-700">
            <AlertTriangle size={24} />
          </div>
          <button
            type="button"
            disabled={saving}
            onClick={() => setShowMinimumConfirm(false)}
            aria-label="Uyarıyı kapat"
            className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-700 disabled:opacity-50"
          >
            <X size={19} />
          </button>
        </div>
        <h2
          id="minimum-uyari-baslik"
          className="mt-4 text-lg font-bold text-slate-900"
        >
          Minimum konaklama süresi altında
        </h2>
        <p
          id="minimum-uyari-aciklama"
          className="mt-2 text-sm leading-6 text-slate-600"
        >
          <strong>{getVillaName(currentVilla)}</strong> için minimum konaklama
          süresi <strong>{minimumKonaklama} gece</strong>, seçtiğiniz süre ise
          <strong> {nights} gece</strong>. Bu kuralı istisna olarak aşmak ve
          rezervasyonu yine de oluşturmak istiyor musunuz?
        </p>
        <div className="mt-4 rounded-xl bg-slate-50 p-4 text-sm text-slate-700">
          <div className="flex justify-between gap-3">
            <span className="text-slate-500">Giriş</span>
            <strong>{form.girisTarihi}</strong>
          </div>
          <div className="mt-2 flex justify-between gap-3">
            <span className="text-slate-500">Çıkış</span>
            <strong>{form.cikisTarihi}</strong>
          </div>
          <div className="mt-2 flex justify-between gap-3">
            <span className="text-slate-500">Eksik gece</span>
            <strong>{minimumKonaklama - nights}</strong>
          </div>
        </div>
        <p className="mt-3 text-xs leading-5 text-slate-500">
          Onay yalnızca minimum konaklama kuralını aşar. Takvim çakışması,
          kapasite ve fiyat kontrolleri devam eder.
        </p>
        <div className="mt-5 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <button
            type="button"
            disabled={saving}
            onClick={() => setShowMinimumConfirm(false)}
            className="h-11 rounded-xl border border-slate-200 px-5 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
          >
            Vazgeç
          </button>
          <button
            type="button"
            disabled={saving || !canSave}
            onClick={() => void submitReservation(true)}
            className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-amber-600 px-5 text-sm font-semibold text-white hover:bg-amber-700 disabled:opacity-50"
          >
            {saving ? (
              <Loader2 size={17} className="animate-spin" />
            ) : (
              <CheckCircle2 size={17} />
            )}
            {saving ? "Kaydediliyor..." : "Yine de oluştur"}
          </button>
        </div>
      </div>
    </div>
  );
}
