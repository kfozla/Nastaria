"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  Bot,
  Headset,
  SlidersHorizontal,
  MessagesSquare,
  ChartNoAxesCombined,
} from "lucide-react";
import { useAuth } from "@/app/components/auth-guard";
import PageBanner, {
  BannerAction,
  RefreshAction,
} from "@/components/common/PageBanner";
import { SectionTabs } from "@/components/common/Controls";
import { settingsQuery } from "@/app/services/aiSatis.service";
import { Busy, ErrorBox } from "@/components/ai-satis/ui";
import Settings from "@/components/ai-satis/Settings";
import Simulator from "@/components/ai-satis/Simulator";
import Report from "@/components/ai-satis/Report";

const tabs = [
  { id: "ayar", label: "Asistan ayarları", Icon: SlidersHorizontal },
  { id: "test", label: "Deneme sohbeti", Icon: MessagesSquare },
  { id: "rapor", label: "Kullanım raporu", Icon: ChartNoAxesCombined },
];
export default function AiSatisPage() {
  const { user } = useAuth();
  const admin = user?.role === "Admin";
  const [tab, setTab] = useState("ayar");
  const query = useQuery(settingsQuery);
  const info = query.data;
  return (
    <div className="space-y-5 pb-5">
      <PageBanner
        scene="messages"
        icon={Bot}
        title="AI Satış Asistanı"
        eyebrow="Yapay zekâ araçları"
        description="WhatsApp ve Instagram üzerinden villa önerilerini ve rezervasyon taleplerini yönetin."
      >
        <RefreshAction
          onClick={() => query.refetch()}
          loading={query.isFetching}
          label="Sunucu durumunu yenile"
        />
        <BannerAction icon={Headset} href="/operasyon-merkezi">
          Operasyon Merkezi
        </BannerAction>
      </PageBanner>
      {admin ? (
        <SectionTabs
          items={tabs}
          value={tab}
          onChange={setTab}
          label="Satış asistanı bölümleri"
        />
      ) : (
        <p className="rounded-xl bg-blue-50 p-4 text-sm text-blue-900">
          Ayarları görüntüleyebilirsiniz. Düzenleme, deneme ve raporlar için
          yönetici yetkisi gerekiyor.
        </p>
      )}
      {query.isPending && <Busy />}
      <ErrorBox error={query.error} retry={() => query.refetch()} />
      {info && (
        <>
          <div hidden={tab !== "ayar"}>
            <Settings info={info} admin={admin} />
          </div>
          {admin && (
            <div hidden={tab !== "test"}>
              <Simulator ready={info.modelHazir} />
            </div>
          )}
          {admin && tab === "rapor" && <Report />}
        </>
      )}
    </div>
  );
}
