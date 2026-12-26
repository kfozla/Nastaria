"use client";
import { Suspense } from "react";
import Link from "next/link";
import { useSearchParams, useRouter } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import {
  ReceiptText,
  Inbox,
  Send,
  CalendarCheck,
  Settings2,
  ArrowLeft,
  FilePlus2,
} from "lucide-react";
import { useAuth } from "@/app/components/auth-guard";
import PageBanner, {
  BannerAction,
  RefreshAction,
} from "@/components/common/PageBanner";
import { SectionTabs } from "@/components/common/Controls";
import {
  useInvoice,
  Loading,
  Message,
  Rows,
  card,
  secondary,
  title,
} from "@/components/fatura/ui";
import { envName } from "@/components/fatura/model";
import NesSettings from "@/components/fatura/NesSettings";
import Lists from "@/components/fatura/Lists";
import Editor from "@/components/fatura/Editor";
import Detail from "@/components/fatura/Detail";

const tabs = [
  { id: "giden", label: "Giden faturalar", Icon: Send },
  {
    id: "bekleyen",
    label: "Faturalanacak rezervasyonlar",
    Icon: CalendarCheck,
  },
  { id: "gelen", label: "Gelen faturalar", Icon: Inbox },
  { id: "ayar", label: "NES ayarları", Icon: Settings2 },
];
export default function Page() {
  const { user } = useAuth();
  if (user?.role !== "Admin")
    return <Message>Faturaları yalnızca yöneticiler görüntüleyebilir.</Message>;
  return (
    <Suspense fallback={<Loading />}>
      <Invoices />
    </Suspense>
  );
}

function Invoices() {
  const params = useSearchParams();
  const router = useRouter();
  const client = useQueryClient();
  const config = useInvoice("/ayarlar");
  const cfg = config.data;
  if (config.isError || !cfg) return <Loading query={config} />;
  if (!["Test", "Canli"].includes(cfg.ortam))
    return <Message>NES ortamı doğrulanamadı.</Message>;
  const tab = tabs.find((t) => t.id === params.get("sekme"))?.id || "giden";
  const id = params.get("id"),
    rid = params.get("rezervasyon");
  const create = params.has("yeni") || rid !== null;
  const standalone = id !== null || create;
  const ready = cfg.aktif && cfg.anahtarVar;
  const incomingEnabled = ready && cfg.gelenAktif !== false;
  const invalid =
    (rid !== null && !/^[1-9]\d{0,9}$/.test(rid)) ||
    (id !== null && !/^[1-9]\d{0,15}$/.test(id)) ||
    (create && id !== null);
  return (
    <div className="space-y-4 pb-5" key={cfg.ortam + cfg.satici}>
      <PageBanner
        scene="finance"
        title="Faturalar"
        icon={ReceiptText}
        eyebrow="Muhasebe"
        description="e-Fatura ve e-Arşiv belgelerinizi yönetin."
        compact={standalone}
      >
        {standalone ? (
          <BannerAction
            icon={ArrowLeft}
            href={rid ? "/faturalar?sekme=bekleyen" : "/faturalar"}
          >
            Listeye dön
          </BannerAction>
        ) : (
          <>
            <RefreshAction
              label="Verileri yenile"
              onClick={() => client.invalidateQueries({ queryKey: ["fatura"] })}
            />
            <BannerAction
              icon={FilePlus2}
              href={ready ? "/faturalar?yeni=1" : undefined}
              disabled={!ready}
            >
              Yeni fatura
            </BannerAction>
          </>
        )}
      </PageBanner>
      <div className="flex flex-wrap items-center gap-x-3 gap-y-2 text-xs font-medium text-slate-600">
        <span
          className={
            "rounded-lg px-3 py-1.5 font-bold " +
            (cfg.ortam === "Test"
              ? "bg-amber-100 text-amber-900"
              : "bg-rose-100 text-rose-800")
          }
        >
          {envName(cfg)} ortamı
        </span>
        <strong>{cfg.satici}</strong>
        <span>
          {cfg.ortam === "Test"
            ? "Yalnızca deneme verisi kullanın."
            : "Gerçek belgeler üzerinde işlem yapıyorsunuz."}
        </span>
        {!cfg.yazmaAcik && (
          <span className="font-bold text-red-700">Gönderim kapalı</span>
        )}
      </div>
      {cfg.anahtarAcmaHatasi && (
        <Message>
          API anahtarı açılamıyor. EC2 Data Protection dizinini kontrol edin
          veya kayıtlı anahtarı yenileyin.
        </Message>
      )}
      {!ready && (
        <Message tone="warn">
          NES devre dışı veya API anahtarı eksik. Sunucu ayarlarını kontrol
          edin.
        </Message>
      )}
      {invalid ? (
        <Message>Geçersiz fatura bağlantısı.</Message>
      ) : id ? (
        <Detail key={id} id={Number(id)} cfg={cfg} />
      ) : create ? (
        ready ? (
          <Editor key={rid || "yeni"} cfg={cfg} rid={Number(rid) || null} />
        ) : (
          <Link href="/faturalar" className={secondary}>
            Faturalara dön
          </Link>
        )
      ) : (
        <>
          <SectionTabs
            label="Fatura bölümleri"
            items={tabs.filter((t) => t.id !== "gelen" || incomingEnabled)}
            value={tab}
            onChange={(key) =>
              router.push("/faturalar?sekme=" + key, { scroll: false })
            }
          />
          {tab === "ayar" ? (
            cfg.yonetebilir ? (
              <NesSettings />
            ) : (
              <section className={card + " p-5"}>
                <h2 className={title}>NES bağlantısı</h2>
                <Rows
                  values={[
                    ["Ortam", envName(cfg)],
                    ["Satıcı", cfg.satici],
                    ["Entegrasyon", cfg.aktif ? "Etkin" : "Kapalı"],
                    ["API anahtarı", cfg.anahtarVar ? "Tanımlı" : "Eksik"],
                    [
                      "Gönderici etiketi",
                      cfg.gondericiVar ? "Tanımlı" : "Eksik",
                    ],
                    ["e-Fatura serisi", cfg.faturaSerisi],
                    ["e-Arşiv serisi", cfg.arsivSerisi],
                    ["KDV oranı", "%" + cfg.kdv],
                    ["Gönderim", cfg.yazmaAcik ? "Açık" : "Kapalı"],
                  ]}
                />
                <p className="mt-3 text-sm text-slate-500">
                  Ayarları değiştirmek için sunucuda yetkilendirilmiş bir
                  yönetici hesabı gerekir.
                </p>
              </section>
            )
          ) : tab === "gelen" && !incomingEnabled ? (
            <Message tone="info">Gelen faturalar kapalı.</Message>
          ) : (
            <Lists key={cfg.ortam + tab} tab={tab} cfg={cfg} />
          )}
        </>
      )}
    </div>
  );
}
