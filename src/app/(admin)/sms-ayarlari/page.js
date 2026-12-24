"use client";

import PageBanner from "@/components/common/PageBanner";
import {
  MessageSquareText as BannerIcon,
  History,
  AlertCircle,
  Loader2,
  MessageSquareText,
  ShieldCheck,
} from "lucide-react";
import { SectionTabs } from "@/components/common/Controls";
import { useEffect, useState } from "react";
import { getSmsAyarlari, getSmsApiError } from "@/app/services/sms.service";
import SmsSettingsForm from "@/components/sms/smsSettingsForm";
import SmsHistory from "@/components/sms/smsHistory";

export default function SmsAyarlariPage() {
  const [settings, setSettings] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [tab, setTab] = useState("settings");
  useEffect(() => {
    const controller = new AbortController();
    let alive = true;
    (async () => {
      try {
        const data = await getSmsAyarlari(controller.signal);
        if (alive) setSettings(data);
      } catch (err) {
        if (alive && !controller.signal.aborted)
          setError(getSmsApiError(err, "SMS ayarları yüklenemedi."));
      } finally {
        if (alive) setLoading(false);
      }
    })();
    return () => {
      alive = false;
      controller.abort();
    };
  }, []);

  return (
    <div className="space-y-6">
      <PageBanner
        icon={BannerIcon}
        title="SMS Ayarları"
        eyebrow="Otomatik bilgilendirme"
        scene="messages"
        description="Rezervasyon bildirimlerini ve gönderim geçmişini yönetin."
      />
      {settings && (
        <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-slate-200 bg-white p-4 text-sm text-slate-600">
          <ShieldCheck size={17} className="text-blue-600" />
          <span>
            Ortam:{" "}
            <strong className="uppercase">
              {settings.ortam || "bilinmiyor"}
            </strong>
          </span>
          <span className="text-slate-300">·</span>
          <span>
            Başlık: <strong>{settings.sender || "Tanımsız"}</strong>
          </span>
          <span className="text-slate-300">·</span>
          <span>
            Sistem: <strong>{settings.aktif ? "Aktif" : "Kapalı"}</strong>
          </span>
        </div>
      )}
      <SectionTabs
        label="SMS ayarları sekmeleri"
        value={tab}
        onChange={setTab}
        items={[
          { id: "settings", label: "SMS Ayarları", Icon: MessageSquareText },
          { id: "history", label: "Gönderim Geçmişi", Icon: History },
        ]}
      />
      {loading && (
        <div className="flex items-center justify-center gap-2 rounded-xl bg-white p-10 text-slate-500">
          <Loader2 className="animate-spin" /> Yükleniyor...
        </div>
      )}
      {!loading && error && (
        <div
          role="alert"
          className="flex items-center gap-2 rounded-xl bg-red-50 p-4 text-sm text-red-700"
        >
          <AlertCircle size={18} />
          {error}
        </div>
      )}
      {!loading && !error && tab === "settings" && (
        <SmsSettingsForm settings={settings} onSaved={setSettings} />
      )}
      {!loading && !error && tab === "history" && <SmsHistory />}
      <p className="text-xs leading-5 text-slate-500">
        İlk sürüm yalnızca rezervasyon onay SMS&apos;lerini destekler. İptal,
        ödeme ve giriş/çıkış hatırlatmaları henüz backend&apos;de bulunmuyor.
        Sandbox modunda gerçek SMS gönderilmez.
      </p>
    </div>
  );
}
