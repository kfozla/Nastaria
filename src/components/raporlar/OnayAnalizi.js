import {
  Building2,
  CalendarDays,
  CircleDollarSign,
  House,
  Layers,
  Wallet,
} from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { DataTable, Section, Stat } from "@/components/raporlar/reportUI";
import { money, number, percent } from "@/components/raporlar/reportUtils";
import { axis, monthsChart } from "@/components/raporlar/RaporGrafikleri";

export function OnayAnalizi({ o, k, aylik }) {
  return (
    <div className="space-y-5">
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <Stat
          title="Onay Ayında Satılan Gece"
          value={number(o.satilanGece)}
          icon={CalendarDays}
        />
        <Stat
          title="Ortalama Konaklama"
          value={`${number(o.ortalamaKonaklamaSuresi, 2)} gece`}
          icon={House}
        />
        <Stat title="ADR" value={money(o.adr)} icon={CircleDollarSign} />
        <Stat
          title="Acente Satış Oranı"
          value={percent(k.acenteSatilanGeceOrani)}
          icon={Layers}
        />
        <Stat
          title="Teorik Kapasite"
          value={`${number(k.teorikKiralanabilirGece)} gece`}
          icon={Building2}
        />
        <Stat
          title="Kapasite Başına Hacim"
          value={money(k.kiralanabilirGeceBasinaHacim)}
          icon={Wallet}
        />
      </div>
      <Section
        title="Aylık Konaklama Geceleri"
        description="Gerçek konaklama tarihlerine göre hesaplanır; onay ayındaki satış gecelerinden farklıdır."
      >
        <div className="h-72">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={monthsChart(aylik)}>
              <CartesianGrid vertical={false} strokeDasharray="3 3" />
              <XAxis dataKey="label" tick={axis} />
              <YAxis tick={axis} allowDecimals={false} />
              <Tooltip />
              <Bar
                dataKey="konaklamaDonemiGece"
                name="Konaklanan Gece"
                fill="#2563eb"
                radius={[4, 4, 0, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </Section>
      <Section
        title="Aylık Ortalama Konaklama Süresi"
        description="Her ay içinde konaklanan gece / o ay konaklaması olan rezervasyon adedi."
      >
        <DataTable
          rows={aylik}
          columns={[
            { key: "ay", label: "Ay" },
            {
              key: "konaklamaDonemiGece",
              label: "Konaklama Gecesi",
              type: "number",
            },
            {
              key: "konaklamaDonemiRezervasyonSayisi",
              label: "Konaklayan Rezervasyon",
              type: "number",
            },
            {
              key: "ortalamaKonaklamaSuresi",
              label: "Ort. Gece",
              type: "number",
            },
          ]}
        />
      </Section>
      <p className="rounded-xl bg-amber-50 p-4 text-sm text-amber-800">
        {k.not ||
          "Acente satış oranı gerçek doluluk oranı değildir; iCal ve diğer acentelerden gelen doluluklar hesaba katılmayabilir."}
      </p>
    </div>
  );
}
