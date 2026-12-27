"use client";

import { useSearchParams } from "next/navigation";
import { scheduleRequest } from "@/utils/scheduleRequest";
import PageBanner, {
  BannerAction,
  RefreshAction,
} from "@/components/common/PageBanner";
import {
  Settings as BannerIcon,
  Bot,
  Building2,
  Loader2,
  AlertCircle,
  ShieldCheck,
  FileText,
  CircleHelp,
  Landmark,
  PanelsTopLeft,
  Plug,
} from "lucide-react";
import { SectionTabs } from "@/components/common/Controls";
import { useCallback, useEffect, useState } from "react";
import {
  getIsletmeAyarlari,
  isletmeApiError,
} from "@/app/services/isletmeAyarlari.service";
import IsletmeBilgileriForm from "@/components/ayarlar/isletmeBilgileriForm";
import LogoUpload from "@/components/ayarlar/logoUpload";
import TursabBelgeUpload from "@/components/ayarlar/tursabBelgeUpload";
import SayfaIcerikleri from "@/components/ayarlar/sayfaIcerikleri";
import SikcaSorulanSorular from "@/components/ayarlar/sikcaSorulanSorular";
import BankaHesaplari from "@/components/ayarlar/bankaHesaplari";
import AnasayfaYonetimi from "@/components/ayarlar/anasayfaYonetimi";
import InstagramEntegrasyonu from "@/components/ayarlar/instagramEntegrasyonu";
import MetaAyarlari from "@/components/ayarlar/MetaAyarlari";
import WhatsAppEntegrasyonu from "@/components/ayarlar/whatsappEntegrasyonu";

const tabs = [
  { id: "isletme", label: "İşletme", Icon: Building2 },
  { id: "anasayfa", label: "Anasayfa Yönetimi", Icon: PanelsTopLeft },
  { id: "icerikler", label: "Sayfa İçerikleri", Icon: FileText },
  { id: "sss", label: "Sıkça Sorulan Sorular", Icon: CircleHelp },
  { id: "banka", label: "Banka Hesapları", Icon: Landmark },
  { id: "entegrasyonlar", label: "Entegrasyonlar", Icon: Plug },
];

export default function AyarlarPage() {
  const params = useSearchParams();
  const [tab, setTab] = useState(
    params.get("tab") === "entegrasyonlar" ? "entegrasyonlar" : "isletme",
  );
  const [metaSurum, setMetaSurum] = useState(0);
  const [settings, setSettings] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadSettings = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      setSettings(await getIsletmeAyarlari());
    } catch (err) {
      setError(isletmeApiError(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => scheduleRequest(loadSettings), [loadSettings]);

  return (
    <div className="space-y-6 pb-10">
      <PageBanner
        icon={BannerIcon}
        title="Ayarlar"
        eyebrow="Yönetim"
        scene="settings"
        description="İşletme profilini, web sitesi içeriğini ve entegrasyonları yönetin."
      >
        <BannerAction icon={Bot} href="/ai-satis">
          AI Satış Asistanı
        </BannerAction>
        {tab === "isletme" && (
          <RefreshAction
            onClick={loadSettings}
            loading={loading}
            showLabel
            label="Yenile"
          />
        )}
      </PageBanner>

      <SectionTabs
        label="Ayar sekmeleri"
        value={tab}
        onChange={setTab}
        items={tabs}
      />

      {tab === "isletme" && (
        <div className="space-y-6">
          <div className="flex items-start gap-3 rounded-2xl border border-blue-100 bg-blue-50/70 p-4">
            <Building2 size={19} className="mt-0.5 shrink-0 text-blue-600" />

            <div>
              <p className="text-sm font-semibold text-blue-900">
                İşletme Profili
              </p>

              <p className="mt-1 text-xs leading-5 text-blue-700">
                Bu bilgiler tek işletme kaydı üzerinde saklanır. Logo ve TÜRSAB
                belgesi ayrı yönetilir.
              </p>
            </div>
          </div>

          {error && (
            <div
              role="alert"
              className="flex gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
            >
              <AlertCircle size={18} />
              {error}
            </div>
          )}

          {loading ? (
            <div className="flex min-h-[350px] flex-col items-center justify-center gap-3 rounded-2xl border border-slate-200 bg-white">
              <Loader2 size={32} className="animate-spin text-blue-600" />
              <p className="text-sm text-slate-500">
                İşletme bilgileri yükleniyor...
              </p>
            </div>
          ) : settings ? (
            <>
              <IsletmeBilgileriForm
                settings={settings}
                onUpdated={setSettings}
              />

              <div className="grid grid-cols-1 items-start gap-6 xl:grid-cols-2">
                <LogoUpload settings={settings} onUpdated={setSettings} />

                <TursabBelgeUpload
                  settings={settings}
                  onUpdated={setSettings}
                />
              </div>

              <div className="flex items-start gap-3 rounded-xl border border-slate-200 bg-white p-4">
                <ShieldCheck size={19} className="mt-0.5 text-slate-500" />
                <p className="text-xs leading-5 text-slate-500">
                  İşletme bilgilerini değiştirme ve belge yükleme işlemleri
                  admin yetkisi gerektirir. Özel belgeler korumalı alanda
                  saklanmalıdır.
                </p>
              </div>
            </>
          ) : (
            <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
              İşletme bilgileri alınamadı.
            </div>
          )}
        </div>
      )}

      {tab === "anasayfa" && <AnasayfaYonetimi />}

      {tab === "icerikler" && <SayfaIcerikleri />}

      {tab === "sss" && <SikcaSorulanSorular />}

      {tab === "banka" && <BankaHesaplari />}
      {tab === "entegrasyonlar" && (
        <div className="space-y-6">
          <MetaAyarlari onSaved={setMetaSurum} />
          <InstagramEntegrasyonu />
          <WhatsAppEntegrasyonu key={metaSurum} />
        </div>
      )}
    </div>
  );
}
