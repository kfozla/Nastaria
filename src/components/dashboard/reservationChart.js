"use client";

import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from "recharts";
import { BarChart3 } from "lucide-react";
import { useEffect, useState } from "react";
import { getLastSixMonthsReservations } from "@/app/services/dashboard.service";

export default function ReservationChart() {
  const [chartData, setChartData] = useState(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    async function fetchChartData() {
      try {
        const data = await getLastSixMonthsReservations();
        setChartData(data);
      } catch {
        setFailed(true);
      }
    }

    fetchChartData();
  }, []);

  return (
    <section className="h-full rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
      <div className="mb-7 flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <BarChart3 size={19} className="text-blue-600" />
            <h2 className="text-base font-bold text-slate-900">
              Rezervasyon Analizi
            </h2>
          </div>

          <p className="mt-2 text-xs text-slate-500">
            Aylara göre oluşturulan rezervasyonlar
          </p>
        </div>

        <div className="rounded-lg bg-slate-100 px-3 py-2 text-xs font-medium text-slate-600">
          Son 6 Ay
        </div>
      </div>

      <div className="h-[280px] w-full min-w-0">
        {!chartData?.length ? (
          <div
            role="status"
            className="flex h-full items-center justify-center text-sm text-slate-500"
          >
            {failed
              ? "Rezervasyon analizi alınamadı."
              : chartData
                ? "Bu dönemde rezervasyon kaydı bulunmuyor."
                : "Yükleniyor…"}
          </div>
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={chartData}
              margin={{ top: 5, right: 0, left: -24, bottom: 0 }}
            >
              <CartesianGrid
                vertical={false}
                stroke="#E2E8F0"
                strokeDasharray="4 4"
              />

              <XAxis
                dataKey="ayAdi"
                axisLine={false}
                tickLine={false}
                tick={{ fill: "#94A3B8", fontSize: 12 }}
                dy={12}
              />

              <YAxis
                allowDecimals={false}
                axisLine={false}
                tickLine={false}
                tick={{ fill: "#94A3B8", fontSize: 12 }}
              />

              <Tooltip
                cursor={{ fill: "#EFF6FF" }}
                formatter={(value) => [value, "Rezervasyon"]}
                contentStyle={{
                  borderRadius: 12,
                  border: "1px solid #E2E8F0",
                  boxShadow: "0 8px 30px rgba(15,23,42,0.08)",
                }}
              />

              <Bar
                dataKey="rezervasyonSayisi"
                name="Rezervasyon"
                fill="#2563EB"
                radius={[7, 7, 0, 0]}
                maxBarSize={48}
              />
            </BarChart>
          </ResponsiveContainer>
        )}
      </div>
    </section>
  );
}
