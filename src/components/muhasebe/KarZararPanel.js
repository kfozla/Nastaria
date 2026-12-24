import { scheduleRequest } from "@/utils/scheduleRequest";
import { useEffect, useState } from "react";
import {
  BarChart3,
  CalendarDays,
  CircleDollarSign,
  Receipt,
  RefreshCcw,
  TrendingDown,
  TrendingUp,
} from "lucide-react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  ReferenceLine,
} from "recharts";
import {
  getKarZararAylik,
  getKarZararYillik,
} from "@/app/services/muhasebe.service";
import {
  tl,
  compact,
  currentMonth,
  mutedButton,
  ErrorBox,
  apiError,
  Metric,
} from "@/components/muhasebe/financeShared";

export function KarZararPanel() {
  const [mode, setMode] = useState("month");
  const [year, setYear] = useState(Number(currentMonth().slice(0, 4)));
  const [month, setMonth] = useState(Number(currentMonth().slice(5, 7)));
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [refresh, setRefresh] = useState(0);

  useEffect(
    () =>
      scheduleRequest(() => {
        let active = true;
        setLoading(true);
        setError("");
        setResult(null);
        const request =
          mode === "month"
            ? getKarZararAylik({ yil: year, ay: month })
            : getKarZararYillik(year);
        request
          .then((data) => {
            if (active) setResult(data?.data ?? data);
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
    [mode, year, month, refresh],
  );

  const monthly = mode === "year" ? (result?.aylar ?? result?.Aylar ?? []) : [];
  const series = monthly.map((r) => ({
    name: [
      "Oca",
      "Şub",
      "Mar",
      "Nis",
      "May",
      "Haz",
      "Tem",
      "Ağu",
      "Eyl",
      "Eki",
      "Kas",
      "Ara",
    ][Number(r.ay ?? r.Ay) - 1],
    komisyon: Number(r.toplamKomisyon ?? r.ToplamKomisyon ?? 0),
    gider: Number(r.toplamGider ?? r.ToplamGider ?? 0),
    net: Number(r.netKarZarar ?? r.NetKarZarar ?? 0),
  }));
  const val = (key) =>
    Number(result?.[key] ?? result?.[key[0].toUpperCase() + key.slice(1)] ?? 0);
  const profit = val("netKarZarar");
  return (
    <section className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-bold text-slate-900">
            Kâr / Zarar Analizi
          </h2>
          <p className="mt-1 text-xs text-slate-500">
            Komisyon onaylandığı ay, giderler ait oldukları ay hesaplanır.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex rounded-xl border border-slate-200 bg-white p-1">
            {[
              { id: "month", label: "Aylık" },
              { id: "year", label: "Yıllık" },
            ].map((o) => (
              <button
                key={o.id}
                type="button"
                onClick={() => setMode(o.id)}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${mode === o.id ? "bg-blue-600 text-white" : "text-slate-600 hover:bg-slate-50"}`}
              >
                {o.label}
              </button>
            ))}
          </div>
          <select
            aria-label="Kâr zarar yılı"
            className="h-9 rounded-lg border border-slate-200 bg-white px-2 text-sm"
            value={year}
            onChange={(e) => setYear(Number(e.target.value))}
          >
            {Array.from(
              { length: 9 },
              (_, i) => Number(currentMonth().slice(0, 4)) + 2 - i,
            ).map((y) => (
              <option key={y} value={y}>
                {y}
              </option>
            ))}
          </select>
          {mode === "month" && (
            <select
              aria-label="Kâr zarar ayı"
              className="h-9 rounded-lg border border-slate-200 bg-white px-2 text-sm"
              value={month}
              onChange={(e) => setMonth(Number(e.target.value))}
            >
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
          )}
          <button
            type="button"
            title="Yenile"
            aria-label="Kâr zarar verilerini yenile"
            className={mutedButton}
            onClick={() => setRefresh((n) => n + 1)}
          >
            <RefreshCcw size={15} />
          </button>
        </div>
      </div>
      <ErrorBox message={error} />
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Metric
          title="Komisyon Geliri"
          value={loading ? "…" : result ? tl(val("toplamKomisyon")) : "—"}
          icon={CircleDollarSign}
        />
        <Metric
          title="Tek Seferlik Giderler"
          value={loading ? "…" : result ? tl(val("tekSeferlikGider")) : "—"}
          icon={Receipt}
        />
        <Metric
          title="Sabit Giderler"
          value={loading ? "…" : result ? tl(val("sabitGider")) : "—"}
          icon={CalendarDays}
        />
        <Metric
          title="Net Kâr / Zarar"
          value={loading ? "…" : result ? tl(profit) : "—"}
          icon={profit < 0 ? TrendingDown : TrendingUp}
          danger={profit < 0}
        />
      </div>
      {mode === "year" && !loading && !error && (
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="mb-4 flex items-center gap-2">
            <BarChart3 size={18} className="text-blue-600" />
            <h3 className="text-sm font-bold text-slate-900">
              Aylara Göre Kâr / Zarar · {year}
            </h3>
          </div>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={series}
                margin={{ top: 8, right: 4, bottom: 4, left: 4 }}
              >
                <CartesianGrid vertical={false} strokeDasharray="3 3" />
                <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                <YAxis
                  tickFormatter={compact}
                  width={65}
                  tick={{ fontSize: 11 }}
                />
                <ReferenceLine y={0} stroke="#64748b" />
                <Tooltip formatter={(v, name) => [tl(v), name]} />
                <Legend wrapperStyle={{ fontSize: 12 }} />
                <Bar
                  name="Komisyon"
                  dataKey="komisyon"
                  fill="#10b981"
                  maxBarSize={16}
                />
                <Bar
                  name="Gider"
                  dataKey="gider"
                  fill="#f59e0b"
                  maxBarSize={16}
                />
                <Bar name="Net" dataKey="net" fill="#2563eb" maxBarSize={16} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}
      <p className="text-xs leading-5 text-slate-400">
        Onaylanıp sonradan iptal edilen rezervasyon mevcut backend kuralına göre
        eski ayın gelirinden çıkarılır. Net kâr/zarar vergi ve tahsilat
        mutabakatı içermez. Yıllık toplam gelecek ayların sabit giderlerini
        içermez.
      </p>
    </section>
  );
}
