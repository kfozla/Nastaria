import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ComposedChart,
  Legend,
  Line,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  money,
  parseMonth,
  shortMoney,
} from "@/components/raporlar/reportUtils";

export const PALETTE = [
  "#2563eb",
  "#10b981",
  "#f59e0b",
  "#8b5cf6",
  "#f43f5e",
  "#06b6d4",
  "#84cc16",
];

export const tooltipMoney = (v) => money(v);

export const axis = { fontSize: 11, fill: "#64748b" };

export const monthsChart = (data = []) =>
  data.map((m) => ({
    ...m,
    label: parseMonth(m.ay),
    toplamGider: Number(m.degiskenGider ?? 0) + Number(m.sabitGider ?? 0),
  }));

export function MonthChart({ items, mode = "all" }) {
  return (
    <div className="h-80 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <ComposedChart
          data={monthsChart(items)}
          margin={{ left: 0, right: 12, top: 5, bottom: 8 }}
        >
          <CartesianGrid
            vertical={false}
            strokeDasharray="3 3"
            stroke="#e2e8f0"
          />
          <XAxis dataKey="label" tick={axis} minTickGap={20} />
          <YAxis tick={axis} tickFormatter={shortMoney} width={60} />
          <Tooltip formatter={tooltipMoney} />
          <Legend wrapperStyle={{ fontSize: 12 }} />
          {mode === "all" && (
            <Bar
              dataKey="kiralamaHacmi"
              name="Kiralama Hacmi"
              fill="#94a3b8"
              maxBarSize={26}
              radius={[4, 4, 0, 0]}
            />
          )}
          <Bar
            dataKey="komisyon"
            name="Komisyon"
            fill="#2563eb"
            maxBarSize={25}
            radius={[4, 4, 0, 0]}
          />
          <Bar
            dataKey="toplamGider"
            name="Gider"
            fill="#f59e0b"
            maxBarSize={25}
            radius={[4, 4, 0, 0]}
          />
          <Line
            dataKey="faaliyetKari"
            name="Faaliyet Kârı"
            stroke="#10b981"
            strokeWidth={2.5}
            dot={{ r: 2 }}
          />
        </ComposedChart>
      </ResponsiveContainer>
    </div>
  );
}

export function ExpensePie({ items }) {
  if (!items?.length)
    return (
      <p className="py-10 text-center text-sm text-slate-500">
        Bu dönemde gider kaydı yok.
      </p>
    );
  return (
    <div className="h-72 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie
            data={items}
            dataKey="tutar"
            nameKey="kategori"
            cx="50%"
            cy="45%"
            innerRadius={55}
            outerRadius={90}
            paddingAngle={2}
          >
            {items.map((_, i) => (
              <Cell key={i} fill={PALETTE[i % PALETTE.length]} />
            ))}
          </Pie>
          <Legend wrapperStyle={{ fontSize: 11 }} />
          <Tooltip formatter={tooltipMoney} />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
}

export function TopVillaChart({ items = [] }) {
  const chartItems = [...items]
    .filter((x) => x.komisyon > 0)
    .sort((a, b) => b.komisyon - a.komisyon)
    .slice(0, 10)
    .reverse();
  if (!chartItems.length)
    return (
      <p className="py-10 text-center text-sm text-slate-500">
        Komisyon oluşturan villa bulunamadı.
      </p>
    );
  return (
    <div style={{ height: Math.max(260, chartItems.length * 35) }}>
      <ResponsiveContainer width="100%" height="100%">
        <BarChart
          data={chartItems}
          layout="vertical"
          margin={{ left: 0, right: 15, top: 5, bottom: 5 }}
        >
          <CartesianGrid horizontal={false} strokeDasharray="3 3" />
          <XAxis type="number" tickFormatter={shortMoney} tick={axis} />
          <YAxis type="category" dataKey="emlakAdi" width={140} tick={axis} />
          <Tooltip formatter={tooltipMoney} />
          <Bar
            dataKey="komisyon"
            name="Komisyon"
            fill="#2563eb"
            radius={[0, 4, 4, 0]}
          />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
