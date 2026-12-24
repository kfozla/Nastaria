import {
  CircleDollarSign,
  House,
  Receipt,
  TrendingUp,
  Wallet,
} from "lucide-react";
import { DataTable, Section, Stat } from "@/components/raporlar/reportUI";
import { money, percent } from "@/components/raporlar/reportUtils";
import { MonthChart } from "@/components/raporlar/RaporGrafikleri";

export function GelirDetayi({ o, aylik }) {
  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Stat
          title="Kiralama Hacmi"
          value={money(o.kiralamaHacmi)}
          icon={House}
        />
        <Stat title="Komisyon" value={money(o.komisyonGeliri)} icon={Wallet} />
        <Stat
          title="Toplam İndirim"
          value={money(o.toplamIndirim)}
          icon={Receipt}
        />
        <Stat
          title="Temizlik Bedeli"
          value={money(o.temizlikUcretiToplami)}
          icon={Receipt}
        />
        <Stat
          title="Değişken Gider"
          value={money(o.degiskenGider)}
          icon={Receipt}
        />
        <Stat title="Sabit Gider" value={money(o.sabitGider)} icon={Receipt} />
        <Stat
          title="Faaliyet Kârı"
          value={money(o.faaliyetKari)}
          danger={Number(o.faaliyetKari) < 0}
          icon={TrendingUp}
        />
        <Stat
          title="Kâr Marjı"
          value={percent(o.faaliyetKarMarji)}
          icon={CircleDollarSign}
        />
      </div>
      <Section title="Aylık Kâr / Zarar">
        <MonthChart items={aylik} mode="profit" />
      </Section>
      <Section title="Aylık Döküm">
        <DataTable
          rows={aylik}
          columns={[
            { key: "ay", label: "Ay" },
            { key: "kiralamaHacmi", label: "Hacim", type: "money" },
            { key: "komisyon", label: "Komisyon", type: "money" },
            { key: "degiskenGider", label: "Değişken", type: "money" },
            { key: "sabitGider", label: "Sabit", type: "money" },
            { key: "faaliyetKari", label: "Kâr/Zarar", type: "money" },
            { key: "satilanGece", label: "Gece", type: "number" },
          ]}
        />
      </Section>
    </div>
  );
}
