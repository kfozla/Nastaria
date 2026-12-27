"use client";

import { BagliHesaplar } from "@/components/ayarlar/whatsapp/BagliHesaplar";
import { useWhatsApp } from "@/components/ayarlar/whatsapp/useWhatsApp";
import {
  MessageCircle,
  Link2,
  RefreshCw,
  Loader2,
  AlertCircle,
  CheckCircle2,
  ShieldCheck,
  ExternalLink,
} from "lucide-react";

export default function WhatsAppEntegrasyonu() {
  const {
    loading,
    sdkReady,
    oauthKapali,
    signupConfig,
    connecting,
    disconnectingId,
    error,
    notice,
    connectWhatsApp,
    refresh,
    disconnect,
    connectedAccounts,
    isBusy,
  } = useWhatsApp();

  return (
    <div className="space-y-6">
      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        {/* Baslik */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 p-5 sm:p-6">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-green-50 p-3 text-green-600">
              <MessageCircle size={22} />
            </div>

            <div>
              <h2 className="font-bold text-slate-900">WhatsApp Business</h2>

              <p className="mt-1 text-xs text-slate-500">
                WhatsApp Cloud API hesap bağlantısı
              </p>
            </div>
          </div>

          {!loading && (
            <span
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold ${
                connectedAccounts.length > 0
                  ? "bg-emerald-50 text-emerald-700"
                  : "bg-slate-100 text-slate-600"
              }`}
            >
              <span
                className={`h-2 w-2 rounded-full ${
                  connectedAccounts.length > 0
                    ? "bg-emerald-500"
                    : "bg-slate-400"
                }`}
              />

              {connectedAccounts.length > 0
                ? `${connectedAccounts.length} Hesap Bağlı`
                : "Bağlı Değil"}
            </span>
          )}
        </div>

        <div className="space-y-5 p-5 sm:p-6">
          {/* Hatalar */}
          {error && (
            <div
              role="alert"
              className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
            >
              <AlertCircle size={18} className="mt-0.5 shrink-0" />
              <p className="flex-1">{error}</p>
            </div>
          )}

          {notice && (
            <div
              role="status"
              className="flex items-start gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-700"
            >
              <CheckCircle2 size={18} className="mt-0.5 shrink-0" />
              <p className="flex-1">{notice}</p>
            </div>
          )}

          {/* Hesaplar */}
          {loading ? (
            <div className="flex min-h-[180px] flex-col items-center justify-center gap-3">
              <Loader2 size={30} className="animate-spin text-blue-600" />

              <p className="text-sm text-slate-500">
                WhatsApp hesapları yükleniyor...
              </p>
            </div>
          ) : connectedAccounts.length > 0 ? (
            <BagliHesaplar
              connectedAccounts={connectedAccounts}
              disconnect={disconnect}
              isBusy={isBusy}
              disconnectingId={disconnectingId}
            />
          ) : (
            <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-200 bg-slate-50/50 px-5 py-10 text-center">
              <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-white text-slate-400 shadow-sm">
                <MessageCircle size={30} />
              </div>

              <h3 className="mt-4 text-sm font-bold text-slate-900">
                WhatsApp hesabı bağlı değil
              </h3>

              <p className="mt-2 max-w-sm text-xs leading-5 text-slate-500">
                WhatsApp Business hesabınızı bağlayarak müşteri mesajlarını
                yönetim panelinizden takip etmeye başlayın.
              </p>
            </div>
          )}

          {/* Baglanti islemleri */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-5">
            <p className="max-w-md text-xs leading-5 text-slate-500">
              {oauthKapali
                ? "OAuth girişi kapalı veya eksik. Manuel erişimi Meta ayarlarından yönetebilirsiniz."
                : "Meta hesabınız üzerinden WhatsApp Business numaranızı yetkilendirin."}
            </p>

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={refresh}
                disabled={isBusy || loading}
                title="Bağlantı ayarlarını yenile"
                className="inline-flex h-11 items-center justify-center rounded-xl border border-slate-200 bg-white px-3 text-slate-600 hover:bg-slate-50 disabled:opacity-50"
              >
                <RefreshCw size={17} />
              </button>

              <button
                type="button"
                onClick={connectWhatsApp}
                disabled={isBusy || !sdkReady || !signupConfig}
                className="inline-flex h-11 items-center gap-2 rounded-xl bg-blue-600 px-5 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:opacity-50"
              >
                {connecting ? (
                  <Loader2 size={17} className="animate-spin" />
                ) : connectedAccounts.length > 0 ? (
                  <RefreshCw size={17} />
                ) : (
                  <Link2 size={17} />
                )}

                {oauthKapali
                  ? "OAuth kapalı"
                  : connecting
                    ? "Bağlantı kuruluyor..."
                    : !sdkReady
                      ? "Hazırlanıyor..."
                      : connectedAccounts.length > 0
                        ? "Hesap Bağla / Yenile"
                        : "WhatsApp Hesabını Bağla"}
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Guvenlik */}
      <div className="flex items-start gap-3 rounded-xl border border-slate-200 bg-white p-4">
        <ShieldCheck size={19} className="mt-0.5 shrink-0 text-slate-500" />

        <div>
          <p className="text-xs font-semibold text-slate-700">
            Güvenli bağlantı
          </p>

          <p className="mt-1 text-xs leading-5 text-slate-500">
            Aynı numarada önce OAuth bağlantısı kullanılır. Manuel token
            yalnızca eşleşen numarada OAuth kaydı yoksa kullanılır.
          </p>

          <p className="mt-2 text-xs leading-5 text-slate-500">
            Bağlantıyı panelden kesmek, Meta tarafındaki uygulama yetkisini
            otomatik iptal etmez.
          </p>

          <a
            href="https://business.facebook.com/settings"
            target="_blank"
            rel="noopener noreferrer"
            className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-blue-600 hover:text-blue-700"
          >
            Meta Business Ayarları
            <ExternalLink size={13} />
          </a>
        </div>
      </div>
    </div>
  );
}
