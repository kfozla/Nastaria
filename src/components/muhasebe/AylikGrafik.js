import { Loader2, BarChart3 } from "lucide-react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from "recharts";
import {
  dateText,
  compactMoney,
  tooltipFormatter,
} from "@/components/muhasebe/muhasebeUtils";

export function AylikGrafik({
  appliedFilters,
  chartLoading,
  chartError,
  hasChartData,
  chartData,
}) {
  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
      <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <BarChart3 size={19} className="text-blue-600" />
            <h2 className="text-base font-bold text-slate-900">
              Aylık Finansal Dağılım (Onay Tarihine Göre)
            </h2>
          </div>
          <p className="mt-1 text-xs text-slate-500">
            Onaylı rezervasyonlar · Onay tarihine göre ·{" "}
            {dateText(appliedFilters.baslangicTarihi)} –{" "}
            {dateText(appliedFilters.bitisTarihi)}
          </p>
        </div>
        {chartLoading && (
          <Loader2 size={18} className="animate-spin text-blue-600" />
        )}
      </div>
      {chartError ? (
        <div
          role="alert"
          className="rounded-xl bg-red-50 p-4 text-sm text-red-700"
        >
          {chartError}
        </div>
      ) : chartLoading ? (
        <div className="flex h-80 items-center justify-center text-sm text-slate-500">
          Grafik yükleniyor...
        </div>
      ) : !hasChartData ? (
        <div className="flex h-80 items-center justify-center text-center text-sm text-slate-500">
          Seçili tarih ve emlak için onaylanmış rezervasyon bulunamadı.
        </div>
      ) : (
        <div className="h-[380px] w-full overflow-x-auto">
          <div
            style={{
              minWidth: `${Math.max(680, chartData.length * 85)}px`,
            }}
            className="h-full"
          >
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={chartData}
                margin={{ top: 12, right: 12, left: 12, bottom: 10 }}
              >
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="label" tick={{ fontSize: 11 }} interval={0} />
                <YAxis
                  tickFormatter={compactMoney}
                  tick={{ fontSize: 11 }}
                  width={62}
                />
                <Tooltip formatter={tooltipFormatter} />
                <Legend wrapperStyle={{ fontSize: 12 }} />
                <Bar
                  name="Rezervasyon Hacmi"
                  dataKey="rezervasyonHacmi"
                  fill="#2563eb"
                  radius={[4, 4, 0, 0]}
                  maxBarSize={19}
                />
                <Bar
                  name="Ön Ödeme"
                  dataKey="onOdeme"
                  fill="#0ea5e9"
                  radius={[4, 4, 0, 0]}
                  maxBarSize={19}
                />
                <Bar
                  name="Acente Komisyonu"
                  dataKey="komisyon"
                  fill="#10b981"
                  radius={[4, 4, 0, 0]}
                  maxBarSize={19}
                />
                <Bar
                  name="Ev Sahibi Hakedişi"
                  dataKey="evSahibiHakedis"
                  fill="#f59e0b"
                  radius={[4, 4, 0, 0]}
                  maxBarSize={19}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}
      <p className="mt-3 text-xs leading-5 text-slate-400">
        Ön ödeme ve komisyon tutarları rezervasyon kayıtlarından alınır; gerçek
        tahsilat ya da transfer bilgisi değildir. Hacim ve hakediş konaklama
        bedeli bazındadır; temizlik ve depozito hariçtir.
      </p>
    </section>
  );
}
