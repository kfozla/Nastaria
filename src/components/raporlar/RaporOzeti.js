import {
  BarChart3,
  Building2,
  CalendarDays,
  CircleDollarSign,
  ClipboardList,
  House,
  Layers,
  Receipt,
  TrendingDown,
  TrendingUp,
  Wallet,
} from "lucide-react";
import { Section, Stat } from "@/components/raporlar/reportUI";
import {
  money,
  number,
  percent,
  parseMonth,
} from "@/components/raporlar/reportUtils";
import {
  MonthChart,
  ExpensePie,
  TopVillaChart,
} from "@/components/raporlar/RaporGrafikleri";

export function RaporOzeti({ o, aylik, villalar, rapor, peak, k }) {
  return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <Stat
          title="Kiralama Hacmi"
          value={money(o.kiralamaHacmi)}
          icon={House}
          hint="Onay tarihine göre satış toplamı"
        />
        <Stat
          title="Komisyon Geliri"
          value={money(o.komisyonGeliri)}
          icon={Wallet}
          hint={`Efektif oran: ${percent(o.efektifKomisyonOrani)}`}
        />
        <Stat
          title="Toplam Gider"
          value={money(o.toplamGider)}
          icon={Receipt}
          hint="Değişken + sabit gider"
        />
        <Stat
          title="Faaliyet Kârı / Zararı"
          value={money(o.faaliyetKari)}
          icon={Number(o.faaliyetKari) < 0 ? TrendingDown : TrendingUp}
          danger={Number(o.faaliyetKari) < 0}
          hint={`Marj: ${percent(o.faaliyetKarMarji)}`}
        />
      </div>
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Stat
          title="Onaylı Rezervasyon"
          value={number(o.onayliRezervasyonSayisi)}
          icon={ClipboardList}
        />
        <Stat
          title="Satılan Gece"
          value={number(o.satilanGece)}
          icon={CalendarDays}
        />
        <Stat
          title="ADR (Gecelik)"
          value={money(o.adr)}
          icon={CircleDollarSign}
        />
        <Stat
          title="Ortalama Konaklama"
          value={`${number(o.ortalamaKonaklamaSuresi, 2)} gece`}
          icon={House}
        />
      </div>
      <Section
        title="Aylık Finansal Performans"
        description="Satış ve komisyon onaylandığı ayda, giderler ait oldukları ayda hesaplanır."
      >
        <MonthChart items={aylik} />
      </Section>
      <div className="grid gap-4 lg:grid-cols-2">
        <Section title="En Çok Komisyon Kazandıran Villalar">
          <TopVillaChart items={villalar} />
        </Section>
        <Section title="Gider Kategorileri">
          <ExpensePie items={rapor.giderKategorileri} />
        </Section>
      </div>
      <div className="grid gap-3 sm:grid-cols-3">
        <Stat
          title="En Yüksek Komisyon Ayı"
          value={peak ? parseMonth(peak.ay) : "—"}
          hint={peak ? money(peak.komisyon) : ""}
          icon={BarChart3}
        />
        <Stat
          title="Portföyde Villa"
          value={number(k.portfoyVillaSayisi)}
          icon={Building2}
        />
        <Stat
          title="Acente Satılan Gece Oranı"
          value={percent(k.acenteSatilanGeceOrani)}
          hint="Gerçek doluluk oranı değildir"
          icon={Layers}
        />
      </div>
    </div>
  );
}
