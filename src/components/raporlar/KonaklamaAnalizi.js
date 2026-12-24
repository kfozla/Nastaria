import {
  CalendarDays,
  ClipboardList,
  Receipt,
  TrendingDown,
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
import {
  money,
  number,
  percent,
  parseMonth,
} from "@/components/raporlar/reportUtils";
import { axis } from "@/components/raporlar/RaporGrafikleri";
import { colsRez } from "@/components/raporlar/raporKolonlari";

export function KonaklamaAnalizi({ a, rapor }) {
  return (
    <div className="space-y-5">
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <Stat
          title="Dönemde Oluşturulan"
          value={number(a.donemdeOlusturulan)}
          icon={ClipboardList}
        />
        <Stat
          title="Onaylı / Tamamlanmış"
          value={number(a.donemdeOlusturulupOnayliVeyaTamamlanmis)}
          icon={ClipboardList}
        />
        <Stat
          title="İptal Edilen"
          value={number(a.donemdeOlusturulupIptalEdilmis)}
          icon={Receipt}
        />
        <Stat
          title="İptal Oranı"
          value={percent(a.iptalOrani)}
          icon={TrendingDown}
        />
        <Stat
          title="İptal Potansiyel Hacmi"
          value={money(a.iptalEdilenPotansiyelHacim)}
          icon={Wallet}
        />
        <Stat
          title="Ortalama Ön Süre"
          value={`${number(a.ortalamaRezervasyonOnSuresiGun, 2)} gün`}
          icon={CalendarDays}
        />
      </div>
      <Section title="Rezervasyon Oluşturma Ayları">
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={Object.entries(a.olusturulmaAyinaGore || {})
                .sort(([x], [y]) => x.localeCompare(y))
                .map(([ay, adet]) => ({ label: parseMonth(ay), adet }))}
            >
              <CartesianGrid vertical={false} strokeDasharray="3 3" />
              <XAxis dataKey="label" tick={axis} />
              <YAxis allowDecimals={false} tick={axis} />
              <Tooltip />
              <Bar
                dataKey="adet"
                name="Rezervasyon"
                fill="#2563eb"
                radius={[4, 4, 0, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </Section>
      <Section
        title="Gerçekleşen Rezervasyonlar"
        description="Bu tablo rapor döneminde onaylanmış ve hâlen geçerli rezervasyonların satışlarını gösterir; iptal edilenler dahil değildir."
      >
        <DataTable rows={rapor.rezervasyonlar || []} columns={colsRez} />
      </Section>
    </div>
  );
}
