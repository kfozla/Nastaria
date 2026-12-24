"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  CalendarDays,
  CheckCircle2,
  ChevronRight,
  House,
  Images,
  LockKeyhole,
  RotateCcw,
  Save,
  Wallet,
} from "lucide-react";

import EmlakForm from "@/components/emlak/form/emlakForm";
import Sources, { AnalysisNotes } from "@/components/emlak/otomasyon/Sources";
import useAnalysis from "@/components/emlak/otomasyon/useAnalysis";
import PeriodImport from "@/components/emlak/otomasyon/PeriodImport";
import CalendarImport from "@/components/emlak/otomasyon/CalendarImport";
import DriveImport from "@/components/emlak/otomasyon/DriveImport";
import {
  Confirmation,
  Result,
  useSave,
} from "@/components/emlak/otomasyon/SavePanel";
import {
  panel,
  primary,
  secondary,
  selected,
  validatePeriods,
  photoError,
  checkUrl,
} from "@/components/emlak/otomasyon/shared";

const formId = "villa-automation-form";

export default function VillaOtomasyonPage() {
  const [version, setVersion] = useState(0);

  function reset() {
    setVersion((value) => value + 1);
    window.scrollTo({ top: 0 });
  }

  return (
    <div className="mx-auto w-full min-w-0 max-w-6xl space-y-4 pb-6">
      <nav
        aria-label="Sayfa yolu"
        className="flex items-center gap-2 text-sm text-slate-500"
      >
        <Link href="/emlaklar" className="hover:text-blue-700">
          Emlaklar
        </Link>
        <ChevronRight size={14} />
        <span aria-current="page">Villa ekleme otomasyonu</span>
      </nav>
      <Studio key={version} reset={reset} />
    </div>
  );
}

function Studio({ reset }) {
  const [tab, setTab] = useState("info");
  const [ready, setReady] = useState(false);
  const [error, setError] = useState("");
  const formRef = useRef(null);
  const tabsRef = useRef(null);
  const analysis = useAnalysis({ formRef, setTab, setError });
  const save = useSave(setError);
  const {
    source,
    update,
    busy,
    analyze,
    analyzedUrl,
    driveUrl,
    prices,
    setPrices,
    files,
    setFiles,
    local,
    setLocal,
    blocks,
    setBlocks,
  } = analysis;

  const web = source.mode === "web";
  const ical = source.mode === "ical" ? source.ical.trim() : "";
  const chosenBlocks = web ? selected(blocks) : [];
  const chosenPrices = selected(prices);
  const chosenFiles = selected(files);
  const photoCount = chosenFiles.length + local.length;
  const disabled = Boolean(busy || save.saving);
  const tabs = [
    ["info", House, "Villa bilgileri", null],
    ["price", Wallet, "Fiyat listesi", chosenPrices.length],
    ["web", CalendarDays, "Takvim", chosenBlocks.length],
    ["photos", Images, "Fotoğraflar", photoCount],
  ];

  function warn(text, section = "info", field) {
    setTab(section);
    setError(text);
    requestAnimationFrame(() => {
      if (field) document.getElementById(field)?.focus();
      else tabsRef.current?.scrollIntoView({ block: "start" });
    });
  }

  function checkDraft(emlak) {
    if (disabled || save.draft || save.result) return;
    setError("");
    if (source.url.trim() && !analyzedUrl) {
      return warn(
        "İlanı analiz et veya manuel kayıt için ilan bağlantısını temizle.",
        "info",
        "listing-url",
      );
    }
    if (ical && !checkUrl(ical)) {
      return warn("Geçerli bir HTTPS iCal bağlantısı gir.", "info", "ical-url");
    }
    if (source.drive.trim() !== driveUrl) {
      return warn(
        "Önce Drive fotoğraflarını listele veya bağlantıyı temizle.",
        "photos",
        "drive-url",
      );
    }
    const priceError = validatePeriods(chosenPrices, true);
    if (priceError) return warn(priceError, "price");

    const blockError = validatePeriods(chosenBlocks, false);
    if (blockError) return warn(blockError, "web");
    if (chosenBlocks.length && !analyzedUrl) {
      return warn(
        "İlandan bloke aktarımı için önce bir ilan analiz et.",
        "web",
        "listing-url",
      );
    }
    const fileError = photoError(chosenFiles, local);
    if (fileError) return warn(fileError, "photos");

    save.setDraft({
      emlak,
      url: analyzedUrl,
      prices: chosenPrices,
      blocks: chosenBlocks,
      ical,
      driveUrl,
      drive: chosenFiles,
      local,
    });
  }

  if (save.result)
    return <Result data={save.result} retry={save.run} reset={reset} />;

  return (
    <div className="min-w-0 space-y-5">
      <Sources
        source={source}
        update={(key, value) => {
          if (key === "mode" && tab === "web" && value !== "web")
            setTab("info");
          update(key, value);
        }}
        locked={Boolean(analyzedUrl)}
        busy={busy}
        onAnalyze={() => analyze()}
        onDrive={() => analyze("drive")}
        onCancel={analysis.cancel}
        hasDrive={Boolean(driveUrl)}
      />

      {analysis.notice && (
        <p
          role="status"
          className="flex items-start gap-2 rounded-xl bg-teal-50 p-4 text-sm text-teal-800"
        >
          <CheckCircle2 size={17} className="mt-0.5 shrink-0" />
          {analysis.notice}
        </p>
      )}
      <AnalysisNotes notes={analysis.notes} unmatched={analysis.unmatched} />

      <nav
        ref={tabsRef}
        aria-label="Villa taslağı bölümleri"
        className={
          panel + " grid scroll-mt-20 grid-cols-2 gap-1 p-1.5 md:grid-cols-4"
        }
      >
        {tabs.map(([key, Icon, label, count]) => (
          <button
            type="button"
            key={key}
            disabled={key === "web" && !web}
            title={
              key === "web" && !web
                ? "Düzenlemek için İlandan al seçeneğini aç"
                : undefined
            }
            aria-pressed={tab === key}
            onClick={() => {
              setTab(key);
              setError("");
            }}
            className={
              "flex min-h-12 items-center justify-center gap-1.5 rounded-xl px-1 text-xs font-semibold transition disabled:cursor-not-allowed disabled:opacity-60 sm:text-sm " +
              (tab === key
                ? "bg-blue-50 text-blue-700"
                : "text-slate-600 hover:bg-slate-50")
            }
          >
            <Icon size={17} /> {label}
            {key === "web" && !web ? (
              <LockKeyhole size={13} />
            ) : (
              count !== null && (
                <span className="rounded-md bg-slate-100 px-1.5 py-0.5 text-xs text-slate-700">
                  {count}
                </span>
              )
            )}
          </button>
        ))}
      </nav>

      <div inert={disabled} className={disabled ? "opacity-60" : ""}>
        <div hidden={tab !== "info"}>
          <EmlakForm
            automation={{
              id: formId,
              formRef,
              onReady: setReady,
              onInvalid: (errors) =>
                warn(
                  errors.havuzBilgileri
                    ? "Havuz ölçülerini tamamla veya eksik havuz kaydını kaldır."
                    : "Villa bilgilerindeki işaretli alanları kontrol et.",
                ),
            }}
            onCreate={checkDraft}
          />
        </div>
        {tab === "price" && (
          <PeriodImport rows={prices} setRows={setPrices} price />
        )}
        {tab === "web" && web && (
          <CalendarImport
            rows={blocks}
            setRows={setBlocks}
            prices={prices}
            onAnalyze={() => analyze("calendar")}
          />
        )}
        {tab === "photos" && (
          <DriveImport
            files={files}
            setFiles={setFiles}
            local={local}
            setLocal={setLocal}
            loaded={Boolean(driveUrl)}
            onBrowse={() => document.getElementById("drive-url")?.focus()}
          />
        )}
      </div>

      <footer
        className={
          panel + " sticky bottom-2 z-30 space-y-2 p-3 shadow-lg sm:p-4"
        }
      >
        {!ready && tab !== "info" && (
          <button
            type="button"
            onClick={() => setTab("info")}
            className="text-sm text-blue-700"
          >
            Form seçenekleri hazır değil. Villa bilgilerini kontrol et.
          </button>
        )}
        {error && (
          <p
            role="alert"
            className="flex max-h-24 gap-2 overflow-auto break-words rounded-lg bg-red-50 p-3 text-sm text-red-800"
          >
            <AlertCircle className="mt-0.5 shrink-0" size={16} />
            {error}
          </p>
        )}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-x-2 sm:block">
            <p className="text-xs font-semibold text-slate-900 sm:text-sm">
              Yayına kapalı taslak
            </p>
            <p className="text-xs text-slate-500 sm:mt-1">
              {chosenPrices.length} fiyat ·{" "}
              {ical ? "iCal" : chosenBlocks.length + " bloke"} · {photoCount}{" "}
              fotoğraf
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              disabled={disabled}
              className={secondary}
              onClick={() => {
                if (
                  window.confirm(
                    "Kaydedilmemiş tüm alanlar ve seçimler temizlensin mi?",
                  )
                )
                  reset();
              }}
            >
              <RotateCcw size={16} /> Sıfırla
            </button>
            <button
              type="submit"
              form={formId}
              disabled={disabled || !ready}
              className={primary}
            >
              <Save size={16} /> İncele ve kaydet
            </button>
          </div>
        </div>
      </footer>

      {save.draft && (
        <Confirmation
          draft={save.draft}
          saving={save.saving}
          cancel={() => save.setDraft(null)}
          confirm={save.confirm}
        />
      )}
    </div>
  );
}
