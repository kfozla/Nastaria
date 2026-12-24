import { ChevronLeft, ChevronRight, Loader2 } from "lucide-react";
import { money, dateText } from "@/components/muhasebe/muhasebeUtils";

export function RezervasyonGelirleri({
  totalCount,
  pageSize,
  setPageSize,
  setPage,
  loading,
  rezervasyonlar,
  page,
  totalPages,
}) {
  return (
    <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-5 py-5">
        <div>
          <h2 className="text-sm font-bold text-slate-900">
            Rezervasyon Muhasebesi
          </h2>
          <p className="mt-1 text-xs text-slate-500">
            {totalCount} onaylanmış rezervasyon
          </p>
        </div>
        <select
          aria-label="Sayfa başına kayıt"
          value={pageSize}
          onChange={(e) => {
            setPageSize(Number(e.target.value));
            setPage(1);
          }}
          className="h-9 rounded-lg border border-slate-200 bg-white px-3 text-sm"
        >
          {[10, 20, 50, 100].map((size) => (
            <option key={size} value={size}>
              {size} kayıt
            </option>
          ))}
        </select>
      </div>
      {loading ? (
        <div className="flex h-64 items-center justify-center">
          <Loader2 size={28} className="animate-spin text-blue-600" />
        </div>
      ) : (
        <>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[1100px] text-left">
              <thead className="bg-slate-50">
                <tr className="text-xs font-semibold text-slate-500">
                  <th className="px-5 py-4">Rezervasyon</th>
                  <th className="px-4 py-4">Müşteri</th>
                  <th className="px-4 py-4">Giriş / Çıkış</th>
                  <th className="px-4 py-4 text-right">Konaklama Ücreti</th>
                  <th className="px-4 py-4 text-right">Temizlik Ücreti</th>
                  <th className="px-4 py-4 text-right">Toplam Fiyat</th>
                  <th className="px-4 py-4 text-right">Ön Ödeme</th>
                  <th className="px-4 py-4 text-right">Komisyon</th>
                  <th className="px-4 py-4 text-right">Ev Sahibi Hakedişi</th>
                  <th className="px-5 py-4 text-right">Acente Borcu</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {rezervasyonlar.map((r) => (
                  <tr key={r.id} className="hover:bg-slate-50">
                    <td className="px-5 py-4">
                      <p className="text-sm font-semibold text-slate-900">
                        {r.emlakAdi || `Emlak #${r.emlakId}`}
                      </p>
                      <p className="mt-1 text-xs text-slate-400">
                        Rezervasyon #{r.id}
                      </p>
                    </td>
                    <td className="px-4 py-4 text-sm text-slate-600">
                      {r.musteriAd} {r.musteriSoyad}
                    </td>
                    <td className="px-4 py-4 text-sm text-slate-600">
                      {dateText(r.girisTarihi)} – {dateText(r.cikisTarihi)}
                    </td>
                    <td className="px-4 py-4 text-right text-sm text-slate-800">
                      {money(r.toplamFiyat)}
                    </td>
                    <td className="px-4 py-4 text-right text-sm text-slate-800">
                      {money(r.temizlikUcreti)}
                    </td>
                    <td className="px-4 py-4 text-right text-sm text-slate-800">
                      {money(r.toplamFiyat + r.temizlikUcreti)}
                    </td>
                    <td className="px-4 py-4 text-right text-sm text-slate-600">
                      {money(r.onOdemeTutari)}
                    </td>
                    <td className="px-4 py-4 text-right text-sm font-semibold text-emerald-700">
                      {money(r.komisyonTutari)}
                    </td>
                    <td className="px-4 py-4 text-right text-sm text-slate-700">
                      {money(r.emlakSahibiHakedis)}
                    </td>
                    <td className="px-5 py-4 text-right text-sm text-slate-700">
                      {money(r.acenteninBorcu)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {rezervasyonlar.length === 0 && (
              <div className="px-6 py-16 text-center text-sm text-slate-500">
                Bu dönem ve emlak için onaylı rezervasyon bulunamadı.
              </div>
            )}
          </div>
          <div className="flex flex-wrap items-center justify-between gap-4 border-t border-slate-100 px-5 py-4">
            <p className="text-xs text-slate-500">
              Toplam {totalCount} kayıttan{" "}
              {totalCount ? (page - 1) * pageSize + 1 : 0}–
              {Math.min(page * pageSize, totalCount)} arası
            </p>
            <div className="flex items-center gap-3">
              <button
                type="button"
                aria-label="Önceki sayfa"
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page === 1}
                className="rounded-lg border border-slate-200 p-2 disabled:opacity-40"
              >
                <ChevronLeft size={18} />
              </button>
              <span className="text-xs font-semibold text-slate-600">
                {page} / {totalPages}
              </span>
              <button
                type="button"
                aria-label="Sonraki sayfa"
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                disabled={page >= totalPages}
                className="rounded-lg border border-slate-200 p-2 disabled:opacity-40"
              >
                <ChevronRight size={18} />
              </button>
            </div>
          </div>
        </>
      )}
    </section>
  );
}
