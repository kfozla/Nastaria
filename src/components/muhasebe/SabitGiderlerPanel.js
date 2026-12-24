import { scheduleRequest } from "@/utils/scheduleRequest";
import { useEffect, useState } from "react";
import { CircleDollarSign, Loader2, Pencil, Plus, Trash2 } from "lucide-react";
import {
  getSabitGiderler,
  updateSabitGiderTutar,
  stopSabitGider,
} from "@/app/services/muhasebe.service";
import {
  tl,
  fmtDate,
  blueButton,
  ErrorBox,
  apiError,
} from "@/components/muhasebe/financeShared";
import { FixedModal } from "@/components/muhasebe/FixedModal";

export function SabitGiderlerPanel({ onDataChanged }) {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [modal, setModal] = useState(undefined);
  const [refresh, setRefresh] = useState(0);
  const [showStopped, setShowStopped] = useState(false);
  const reload = () => {
    setRefresh((v) => v + 1);
    onDataChanged?.();
  };
  useEffect(
    () =>
      scheduleRequest(() => {
        let active = true;
        setLoading(true);
        setError("");
        getSabitGiderler()
          .then((d) => {
            if (active) setItems(Array.isArray(d) ? d : (d?.items ?? []));
          })
          .catch((e) => {
            if (active) setError(apiError(e));
          })
          .finally(() => {
            if (active) setLoading(false);
          });
        return () => {
          active = false;
        };
      }),
    [refresh],
  );
  async function changeAmount(item) {
    const value = window.prompt(
      `${item.ad} için gelecek aydan itibaren geçerli yeni aylık tutar (TL):`,
      String(item.guncelTutar ?? ""),
    );
    if (value === null) return;
    const amount = Number(value.trim().replace(",", "."));
    if (!(amount > 0) || !Number.isFinite(amount)) {
      setError("Geçerli, sıfırdan büyük bir tutar girin.");
      return;
    }
    try {
      await updateSabitGiderTutar(item.id, amount);
      reload();
    } catch (e) {
      setError(apiError(e));
    }
  }
  const visibleItems = showStopped ? items : items.filter((r) => !r.bitisAyi);
  async function stop(item) {
    if (
      !window.confirm(
        `“${item.ad}” sabit gideri gelecek aydan itibaren durdurulsun mu?`,
      )
    )
      return;
    try {
      await stopSabitGider(item.id);
      reload();
    } catch (e) {
      setError(apiError(e));
    }
  }
  return (
    <section className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-bold text-slate-900">Sabit Giderler</h2>
          <p className="mt-1 text-xs text-slate-500">
            Aylık kira, personel ve abonelik giderleri. Durdurulan giderler
            sonraki aydan itibaren hesaplanmaz.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <label className="flex items-center gap-2 text-xs font-medium text-slate-600">
            <input
              type="checkbox"
              checked={showStopped}
              onChange={(e) => setShowStopped(e.target.checked)}
            />{" "}
            Durdurulanları göster
          </label>
          <button
            type="button"
            className={blueButton}
            onClick={() => setModal(null)}
          >
            <Plus size={17} /> Sabit Gider Ekle
          </button>
        </div>
      </div>
      <ErrorBox message={error} />
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[740px] text-left">
            <thead className="bg-slate-50 text-xs font-semibold text-slate-500">
              <tr>
                <th className="px-5 py-4">Gider</th>
                <th className="px-4 py-4">Kategori</th>
                <th className="px-4 py-4">Başlangıç</th>
                <th className="px-4 py-4">Durum</th>
                <th className="px-4 py-4 text-right">Bu Ayki Tutar</th>
                <th className="px-5 py-4 text-right">İşlemler</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {visibleItems.map((r) => (
                <tr key={r.id} className="hover:bg-slate-50">
                  <td className="px-5 py-4">
                    <p className="text-sm font-semibold text-slate-900">
                      {r.ad}
                    </p>
                    <p className="mt-1 text-xs text-slate-400">
                      {r.aciklama || "—"}
                    </p>
                  </td>
                  <td className="px-4 py-4 text-sm text-slate-600">
                    {r.kategori}
                  </td>
                  <td className="px-4 py-4 text-sm text-slate-600">
                    {fmtDate(r.baslangicAyi)}
                  </td>
                  <td className="px-4 py-4">
                    <span
                      className={`rounded-full px-2.5 py-1 text-xs font-semibold ${r.isActive ? "bg-emerald-50 text-emerald-700" : "bg-slate-100 text-slate-500"}`}
                    >
                      {r.isActive
                        ? "Aktif"
                        : r.bitisAyi
                          ? "Durduruldu"
                          : "Başlamadı"}
                    </span>
                  </td>
                  <td className="px-4 py-4 text-right text-sm font-semibold text-slate-900">
                    {r.guncelTutar == null ? "—" : tl(r.guncelTutar)}
                  </td>
                  <td className="px-5 py-4">
                    <div className="flex justify-end gap-1">
                      <button
                        type="button"
                        aria-label="Düzenle"
                        title="Düzenle"
                        className="rounded-lg p-2 text-blue-600 hover:bg-blue-50"
                        onClick={() => setModal(r)}
                      >
                        <Pencil size={16} />
                      </button>
                      <button
                        type="button"
                        disabled={Boolean(r.bitisAyi)}
                        title="Gelecek ayın tutarını değiştir"
                        aria-label="Tutar değiştir"
                        className="rounded-lg p-2 text-emerald-600 hover:bg-emerald-50 disabled:opacity-40"
                        onClick={() => changeAmount(r)}
                      >
                        <CircleDollarSign size={17} />
                      </button>
                      <button
                        type="button"
                        disabled={Boolean(r.bitisAyi)}
                        title="Gelecek aydan itibaren durdur (kalıcı silme değildir)"
                        aria-label="Gideri durdur"
                        className="rounded-lg p-2 text-rose-600 hover:bg-rose-50 disabled:opacity-40"
                        onClick={() => stop(r)}
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {loading && (
            <div className="flex justify-center gap-2 py-14 text-sm text-slate-500">
              <Loader2 size={17} className="animate-spin" /> Yükleniyor...
            </div>
          )}
          {!loading && visibleItems.length === 0 && (
            <div className="py-16 text-center text-sm text-slate-500">
              {showStopped
                ? "Henüz sabit gider eklenmemiş."
                : "Aktif veya planlanmış sabit gider bulunamadı."}
            </div>
          )}
        </div>
      </div>
      <p className="text-xs text-slate-400">
        “Durdur” geçmiş giderleri silmez, sonraki aydan itibaren hesaba katmaz.
        Tutar düzenleme geçmiş ayların tutarını değiştirmez.
      </p>
      {modal !== undefined && (
        <FixedModal
          edit={modal}
          onClose={() => setModal(undefined)}
          onSaved={() => {
            setModal(undefined);
            reload();
          }}
        />
      )}
    </section>
  );
}
