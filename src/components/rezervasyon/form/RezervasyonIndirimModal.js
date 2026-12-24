import { Tags, Percent, X } from "lucide-react";
import { formatPrice } from "@/utils/emlakCalendar";
import {
  inputClass,
  labelClass,
  initialDiscount,
} from "@/components/rezervasyon/form/formAlanlari";

export function RezervasyonIndirimModal({
  saving,
  setDiscountOpen,
  updateDiscount,
  discount,
  setDiscount,
  hesap,
}) {
  const {
    genelMod,
    brutKonaklama,
    validCommission,
    komisyonOrani,
    bazKomisyon,
    genelIndirim,
    netKonaklama,
    netKomisyon,
    netEvSahibiPayi,
    evSahibiIndirimi,
    acenteIndirimi,
    toplamIndirim,
    netTemizlik,
    toplamRezervasyonTutari,
    indirimHatasi,
  } = hesap;
  return (
    <div
      className="fixed inset-0 z-[90] flex items-center justify-center bg-slate-950/60 p-4"
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !saving)
          setDiscountOpen(false);
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="indirim-modal-baslik"
        className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl bg-white p-5 shadow-2xl sm:p-6"
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-blue-50 p-3 text-blue-600">
              <Tags size={22} />
            </div>
            <div>
              <h2
                id="indirim-modal-baslik"
                className="text-lg font-bold text-slate-900"
              >
                Fiyat Düzenlemeleri
              </h2>
              <p className="mt-1 text-xs text-slate-500">
                İndirimler rezervasyonla birlikte kaydedilir.
              </p>
            </div>
          </div>
          <button
            type="button"
            aria-label="Kapat"
            onClick={() => setDiscountOpen(false)}
            className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
          >
            <X size={19} />
          </button>
        </div>

        <div className="mt-5 space-y-5">
          <div className="grid grid-cols-2 gap-2 rounded-xl bg-slate-100 p-1">
            <button
              type="button"
              onClick={() => updateDiscount("indirimModu", "genel")}
              className={`rounded-lg px-3 py-2.5 text-sm font-semibold ${genelMod ? "bg-white text-blue-700 shadow-sm" : "text-slate-600"}`}
            >
              Genel indirim
            </button>
            <button
              type="button"
              onClick={() => updateDiscount("indirimModu", "pay")}
              className={`rounded-lg px-3 py-2.5 text-sm font-semibold ${!genelMod ? "bg-white text-blue-700 shadow-sm" : "text-slate-600"}`}
            >
              Ev sahibi / acente
            </button>
          </div>
          <div className="rounded-xl bg-slate-50 p-4 text-sm">
            <div className="flex justify-between gap-2">
              <span className="text-slate-500">
                Konaklama (takvim indirimi sonrası)
              </span>
              <strong>{formatPrice(brutKonaklama)}</strong>
            </div>
            <div className="mt-2 flex justify-between gap-2">
              <span className="text-slate-500">
                İndirim öncesi komisyon{" "}
                {validCommission ? `(%${komisyonOrani})` : "(bilinmiyor)"}
              </span>
              <strong>
                {validCommission ? formatPrice(bazKomisyon) : "—"}
              </strong>
            </div>
          </div>

          {genelMod && (
            <div className="space-y-3 rounded-xl border border-emerald-200 bg-emerald-50/40 p-4">
              <div className="flex items-center gap-2 font-semibold text-slate-800">
                <Tags size={17} className="text-emerald-600" /> Genel
                rezervasyon indirimi
              </div>
              <p className="text-xs leading-5 text-slate-500">
                Brüt tutardan düşülür. Komisyon indirimli konaklama bedelinden
                yeniden hesaplanır; kalan tutar ev sahibinin payıdır.
              </p>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className={labelClass}>İndirim türü</label>
                  <select
                    className={inputClass}
                    value={discount.genelIndirimTipi}
                    onChange={(e) =>
                      updateDiscount("genelIndirimTipi", Number(e.target.value))
                    }
                  >
                    <option value={0}>İndirim yok</option>
                    <option value={1}>Yüzde (%)</option>
                    <option value={2}>Sabit tutar (TL)</option>
                  </select>
                </div>
                <div>
                  <label className={labelClass}>Değer</label>
                  <input
                    className={inputClass}
                    type="number"
                    min="0"
                    step="0.01"
                    max={discount.genelIndirimTipi === 1 ? 100 : undefined}
                    disabled={discount.genelIndirimTipi === 0}
                    value={discount.genelIndirimDegeri}
                    onChange={(e) =>
                      updateDiscount("genelIndirimDegeri", e.target.value)
                    }
                  />
                </div>
              </div>
              <div className="flex justify-between gap-2 text-sm">
                <span className="text-slate-600">Genel indirim</span>
                <strong className="text-emerald-700">
                  −{formatPrice(Math.max(0, genelIndirim || 0))}
                </strong>
              </div>
              <div className="flex justify-between gap-2 text-sm">
                <span className="text-slate-600">İndirimli konaklama</span>
                <strong>{formatPrice(Math.max(0, netKonaklama || 0))}</strong>
              </div>
              <div className="flex justify-between gap-2 text-sm">
                <span className="text-slate-600">
                  Acente komisyonu (
                  {validCommission ? `%${komisyonOrani}` : "—"})
                </span>
                <strong>
                  {validCommission
                    ? formatPrice(Math.max(0, netKomisyon || 0))
                    : "—"}
                </strong>
              </div>
              <div className="flex justify-between gap-2 text-sm">
                <span className="text-slate-600">Ev sahibinin payı</span>
                <strong>
                  {validCommission
                    ? formatPrice(Math.max(0, netEvSahibiPayi || 0))
                    : "—"}
                </strong>
              </div>
            </div>
          )}

          {!genelMod && (
            <>
              <div className="space-y-3 rounded-xl border border-slate-200 p-4">
                <div className="flex items-center gap-2 font-semibold text-slate-800">
                  <Percent size={17} className="text-blue-600" /> Ev sahibi
                  indirimi
                </div>
                <p className="text-xs text-slate-500">
                  Yüzde seçilirse brüt konaklama bedeli üzerinden hesaplanır. Ev
                  sahibinin payını aşamaz.
                </p>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label className={labelClass}>İndirim türü</label>
                    <select
                      value={discount.evSahibiIndirimTipi}
                      onChange={(e) =>
                        updateDiscount(
                          "evSahibiIndirimTipi",
                          Number(e.target.value),
                        )
                      }
                      className={inputClass}
                    >
                      <option value={0}>İndirim yok</option>
                      <option value={1}>Yüzde (%)</option>
                      <option value={2}>Sabit tutar (TL)</option>
                    </select>
                  </div>
                  <div>
                    <label className={labelClass}>Değer</label>
                    <input
                      type="number"
                      min="0"
                      step="0.01"
                      inputMode="decimal"
                      max={discount.evSahibiIndirimTipi === 1 ? 100 : undefined}
                      disabled={discount.evSahibiIndirimTipi === 0}
                      value={discount.evSahibiIndirimDegeri}
                      onChange={(e) =>
                        updateDiscount("evSahibiIndirimDegeri", e.target.value)
                      }
                      className={inputClass}
                    />
                  </div>
                </div>
                <div className="text-right text-sm font-semibold text-emerald-700">
                  İndirim: −{formatPrice(Math.max(0, evSahibiIndirimi || 0))}
                </div>
              </div>

              <div className="space-y-3 rounded-xl border border-slate-200 p-4">
                <div className="flex items-center gap-2 font-semibold text-slate-800">
                  <Percent size={17} className="text-blue-600" /> Acente
                  indirimi
                </div>
                <p className="text-xs text-slate-500">
                  Yüzde seçilirse komisyonun yüzdesi alınır. Komisyonun
                  tamamından fazlası indirilemez.
                </p>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label className={labelClass}>İndirim türü</label>
                    <select
                      value={discount.acenteIndirimTipi}
                      onChange={(e) =>
                        updateDiscount(
                          "acenteIndirimTipi",
                          Number(e.target.value),
                        )
                      }
                      className={inputClass}
                    >
                      <option value={0}>İndirim yok</option>
                      <option value={1}>Komisyon yüzdesi (%)</option>
                      <option value={2}>Sabit tutar (TL)</option>
                    </select>
                  </div>
                  <div>
                    <label className={labelClass}>Değer</label>
                    <input
                      type="number"
                      min="0"
                      step="0.01"
                      inputMode="decimal"
                      max={discount.acenteIndirimTipi === 1 ? 100 : undefined}
                      disabled={discount.acenteIndirimTipi === 0}
                      value={discount.acenteIndirimDegeri}
                      onChange={(e) =>
                        updateDiscount("acenteIndirimDegeri", e.target.value)
                      }
                      className={inputClass}
                    />
                  </div>
                </div>
                <div className="flex justify-between gap-2 text-sm">
                  <span className="text-slate-500">
                    Net komisyon (önizleme)
                  </span>
                  <strong>{formatPrice(netKomisyon)}</strong>
                </div>
                <div className="text-right text-sm font-semibold text-emerald-700">
                  İndirim: −{formatPrice(Math.max(0, acenteIndirimi || 0))}
                </div>
              </div>
            </>
          )}

          <label className="flex cursor-pointer items-center justify-between gap-3 rounded-xl border border-slate-200 p-4">
            <div>
              <p className="text-sm font-semibold text-slate-800">
                Temizlik ücreti alınsın
              </p>
              <p className="mt-1 text-xs text-slate-500">
                Kapalıysa koşullu temizlik ücreti 0 TL kaydedilir.
              </p>
            </div>
            <input
              type="checkbox"
              checked={discount.temizlikUcretiAlinsin}
              onChange={(e) =>
                updateDiscount("temizlikUcretiAlinsin", e.target.checked)
              }
              className="h-5 w-5 accent-blue-600"
            />
          </label>

          <div className="rounded-xl bg-blue-50 p-4">
            <div className="flex justify-between gap-2 text-sm text-blue-900">
              <span>Toplam indirim</span>
              <strong>−{formatPrice(Math.max(0, toplamIndirim || 0))}</strong>
            </div>
            <div className="mt-2 flex justify-between gap-2 text-sm text-blue-900">
              <span>Temizlik</span>
              <strong>{formatPrice(netTemizlik)}</strong>
            </div>
            <div className="mt-3 flex items-center justify-between gap-2 border-t border-blue-100 pt-3 font-bold text-blue-900">
              <span>Müşteri toplamı</span>
              <span className="text-xl">
                {formatPrice(toplamRezervasyonTutari ?? 0)}
              </span>
            </div>
          </div>
          {indirimHatasi && (
            <p
              role="alert"
              className="rounded-lg bg-red-50 p-3 text-sm text-red-700"
            >
              {indirimHatasi}
            </p>
          )}
          <p className="text-xs text-slate-500">
            Tutarlar önizlemedir. Kesin indirim, komisyon ve ön ödeme
            backend&apos;de yeniden hesaplanır.
          </p>
        </div>
        <div className="mt-5 flex flex-wrap justify-end gap-2">
          <button
            type="button"
            onClick={() => setDiscount({ ...initialDiscount })}
            className="h-11 rounded-xl border border-slate-200 px-4 text-sm font-semibold text-slate-700 hover:bg-slate-50"
          >
            Sıfırla
          </button>
          <button
            type="button"
            disabled={Boolean(indirimHatasi)}
            onClick={() => setDiscountOpen(false)}
            className="h-11 rounded-xl bg-blue-600 px-5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
          >
            Tamam
          </button>
        </div>
      </div>
    </div>
  );
}
