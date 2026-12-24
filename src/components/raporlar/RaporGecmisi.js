import { Archive, BarChart3, Download, Loader2, Trash2 } from "lucide-react";
import {
  inputClass,
  secondaryButton,
  Section,
} from "@/components/raporlar/reportUI";
import { addDays, dateTR, dateTimeTR } from "@/components/raporlar/reportUtils";

export function RaporGecmisi({
  history,
  historyQuery,
  setHistoryQuery,
  historyLoading,
  filteredHistory,
  openReport,
  download,
  excelLoading,
  remove,
  deleting,
}) {
  return (
    <Section
      title="Geçmiş Raporlar"
      description="Kaydedilmiş snapshot raporları, oluşturuldukları tarihteki rakamları korur."
      right={
        <span className="rounded-lg bg-slate-100 px-2.5 py-1 text-xs text-slate-600">
          {history.length} rapor
        </span>
      }
    >
      <div className="mb-3">
        <input
          className={`${inputClass} max-w-sm`}
          value={historyQuery}
          onChange={(e) => setHistoryQuery(e.target.value)}
          placeholder="Rapor adı veya tarihe göre ara..."
          aria-label="Geçmiş raporlarda ara"
        />
      </div>
      {historyLoading && !history.length ? (
        <p className="py-10 text-center text-sm text-slate-500">
          <Loader2 size={20} className="mx-auto mb-2 animate-spin" /> Raporlar
          yükleniyor...
        </p>
      ) : filteredHistory.length === 0 ? (
        <div className="rounded-xl bg-slate-50 p-10 text-center text-sm text-slate-500">
          <Archive size={28} className="mx-auto mb-2" /> Henüz kayıtlı rapor
          yok.
        </div>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-slate-200">
          <table className="min-w-full whitespace-nowrap text-left text-sm">
            <thead className="bg-slate-50 text-xs text-slate-600">
              <tr>
                <th className="px-4 py-3">Rapor</th>
                <th className="px-4 py-3">Başlangıç</th>
                <th className="px-4 py-3">Bitiş (dahil)</th>
                <th className="px-4 py-3">Oluşturulma</th>
                <th className="px-4 py-3 text-right">İşlemler</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredHistory.map((item) => (
                <tr key={item.id} className="hover:bg-slate-50">
                  <td className="px-4 py-3 font-medium">{item.raporAdi}</td>
                  <td className="px-4 py-3">{dateTR(item.baslangicTarihi)}</td>
                  <td className="px-4 py-3">
                    {dateTR(addDays(item.bitisTarihi, -1))}
                  </td>
                  <td className="px-4 py-3">
                    {dateTimeTR(item.olusturulmaTarihiUtc)}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex justify-end gap-2">
                      <button
                        onClick={() => openReport(item.id)}
                        className={secondaryButton}
                        title="Görüntüle"
                      >
                        <BarChart3 size={15} />
                        <span className="hidden xl:inline">Görüntüle</span>
                      </button>
                      <button
                        onClick={() => download(item.id, item.raporAdi)}
                        disabled={excelLoading}
                        className={secondaryButton}
                        title="Excel indir"
                      >
                        <Download size={15} />
                      </button>
                      <button
                        onClick={() => remove(item.id)}
                        disabled={deleting === item.id}
                        className="inline-flex min-h-10 items-center rounded-xl border border-rose-200 px-3 text-rose-600 hover:bg-rose-50 disabled:opacity-50"
                        title="Sil"
                      >
                        {deleting === item.id ? (
                          <Loader2 size={16} className="animate-spin" />
                        ) : (
                          <Trash2 size={16} />
                        )}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </Section>
  );
}
