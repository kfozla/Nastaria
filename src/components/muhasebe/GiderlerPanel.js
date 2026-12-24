import { scheduleRequest } from "@/utils/scheduleRequest";
import { useEffect, useState } from "react";
import {
  ChevronLeft,
  ChevronRight,
  Loader2,
  Pencil,
  Plus,
  RefreshCcw,
  Trash2,
} from "lucide-react";
import { getGiderler, deleteGider } from "@/app/services/muhasebe.service";
import {
  tl,
  fmtDate,
  currentMonth,
  input,
  mutedButton,
  blueButton,
  ErrorBox,
  apiError,
} from "@/components/muhasebe/financeShared";
import { ExpenseModal } from "@/components/muhasebe/ExpenseModal";

export function GiderlerPanel({ onDataChanged }) {
  const [filters, setFilters] = useState({
    yil: Number(currentMonth().slice(0, 4)),
    ay: Number(currentMonth().slice(5, 7)),
  });
  const [page, setPage] = useState(1);
  const [items, setItems] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [modal, setModal] = useState(undefined);
  const [refresh, setRefresh] = useState(0);
  const size = 20;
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
        getGiderler({ ...filters, page, pageSize: size })
          .then((d) => {
            if (active) {
              setItems(d.items ?? d.Items ?? []);
              setTotal(d.totalCount ?? d.TotalCount ?? 0);
            }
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
    [filters, page, refresh],
  );
  const totalPages = Math.max(1, Math.ceil(total / size));
  async function remove(item) {
    if (
      !window.confirm(
        `“${item.ad}” giderini silmek istediğine emin misin? Geçmiş kâr-zarar raporu değişecektir.`,
      )
    )
      return;
    try {
      await deleteGider(item.id);
      setPage(1);
      reload();
    } catch (e) {
      setError(apiError(e));
    }
  }
  return (
    <section className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-bold text-slate-900">
            Tek Seferlik Giderler
          </h2>
          <p className="mt-1 text-xs text-slate-500">
            Reklam, bakım, ulaşım ve diğer harcamaları yönetin.
          </p>
        </div>
        <button
          type="button"
          className={blueButton}
          onClick={() => setModal(null)}
        >
          <Plus size={17} /> Gider Ekle
        </button>
      </div>
      <div className="flex flex-wrap gap-2 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
        <select
          aria-label="Gider yılı"
          className={input + " max-w-40"}
          value={filters.yil}
          onChange={(e) => {
            setPage(1);
            setFilters((f) => ({ ...f, yil: Number(e.target.value) }));
          }}
        >
          {Array.from(
            { length: 9 },
            (_, i) => Number(currentMonth().slice(0, 4)) + 2 - i,
          ).map((y) => (
            <option value={y} key={y}>
              {y}
            </option>
          ))}
        </select>
        <select
          aria-label="Gider ayı"
          className={input + " max-w-48"}
          value={filters.ay || ""}
          onChange={(e) => {
            setPage(1);
            setFilters((f) => ({
              ...f,
              ay: e.target.value ? Number(e.target.value) : undefined,
            }));
          }}
        >
          <option value="">Tüm yıl</option>
          {[
            "Ocak",
            "Şubat",
            "Mart",
            "Nisan",
            "Mayıs",
            "Haziran",
            "Temmuz",
            "Ağustos",
            "Eylül",
            "Ekim",
            "Kasım",
            "Aralık",
          ].map((m, i) => (
            <option value={i + 1} key={m}>
              {m}
            </option>
          ))}
        </select>
        <button
          title="Yenile"
          type="button"
          onClick={reload}
          className={mutedButton}
        >
          <RefreshCcw size={16} />
        </button>
      </div>
      <ErrorBox message={error} />
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] text-left">
            <thead className="bg-slate-50 text-xs font-semibold text-slate-500">
              <tr>
                <th className="px-5 py-4">Gider</th>
                <th className="px-4 py-4">Kategori</th>
                <th className="px-4 py-4">Tarih</th>
                <th className="px-4 py-4">Emlak</th>
                <th className="px-4 py-4 text-right">Tutar</th>
                <th className="px-5 py-4 text-right">İşlem</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {items.map((r) => (
                <tr key={r.id} className="hover:bg-slate-50">
                  <td className="px-5 py-4">
                    <p className="text-sm font-semibold text-slate-900">
                      {r.ad}
                    </p>
                    <p className="mt-1 max-w-sm truncate text-xs text-slate-400">
                      {r.aciklama || "—"}
                    </p>
                  </td>
                  <td className="px-4 py-4 text-sm text-slate-600">
                    {r.kategori}
                  </td>
                  <td className="px-4 py-4 text-sm text-slate-600">
                    {fmtDate(r.tarih)}
                  </td>
                  <td className="px-4 py-4 text-sm text-slate-600">
                    {r.emlakId ? `#${r.emlakId}` : "Genel"}
                  </td>
                  <td className="px-4 py-4 text-right text-sm font-semibold text-slate-900">
                    {tl(r.tutar)}
                  </td>
                  <td className="px-5 py-4">
                    <div className="flex justify-end gap-1">
                      <button
                        title="Düzenle"
                        aria-label="Gideri düzenle"
                        className="rounded-lg p-2 text-blue-600 hover:bg-blue-50"
                        onClick={() => setModal(r)}
                      >
                        <Pencil size={16} />
                      </button>
                      <button
                        title="Sil"
                        aria-label="Gideri sil"
                        className="rounded-lg p-2 text-rose-600 hover:bg-rose-50"
                        onClick={() => remove(r)}
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {!loading && items.length === 0 && (
            <div className="py-16 text-center text-sm text-slate-500">
              Bu dönemde gider bulunamadı.
            </div>
          )}
          {loading && (
            <div className="flex items-center justify-center gap-2 py-14 text-sm text-slate-500">
              <Loader2 size={17} className="animate-spin" /> Giderler
              yükleniyor...
            </div>
          )}
        </div>
        <div className="flex items-center justify-between border-t border-slate-100 px-5 py-4 text-xs text-slate-500">
          <span>Toplam {total} gider</span>
          <div className="flex items-center gap-3">
            <button
              aria-label="Önceki sayfa"
              type="button"
              disabled={page <= 1}
              onClick={() => setPage((p) => p - 1)}
              className="rounded-lg border p-2 disabled:opacity-40"
            >
              <ChevronLeft size={16} />
            </button>
            <span>
              {page} / {totalPages}
            </span>
            <button
              aria-label="Sonraki sayfa"
              type="button"
              disabled={page >= totalPages}
              onClick={() => setPage((p) => p + 1)}
              className="rounded-lg border p-2 disabled:opacity-40"
            >
              <ChevronRight size={16} />
            </button>
          </div>
        </div>
      </div>
      {modal !== undefined && (
        <ExpenseModal
          edit={modal}
          onClose={() => setModal(undefined)}
          onSaved={() => {
            setModal(undefined);
            setPage(1);
            reload();
          }}
        />
      )}
    </section>
  );
}
