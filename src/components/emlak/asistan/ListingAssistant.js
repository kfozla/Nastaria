"use client";

import { useEffect, useRef, useState } from "react";
import {
  AlertCircle,
  CheckCircle2,
  Link2,
  Loader2,
  Sparkles,
} from "lucide-react";
import { analyzeVilla } from "@/app/services/villaOtomasyon.service";
import {
  checkUrl,
  errorText,
  primary,
  secondary,
  tag,
} from "../otomasyon/shared";

const modes = {
  info: [
    "İlanla otomatik doldur",
    "İlanı analiz et",
    "Formu elle de doldurabilirsin. Analiz, düzenlediğin alanları korur.",
  ],
  fiyat: [
    "İlandan fiyat getir",
    "Fiyatları analiz et",
    "Gecelik TL fiyatlarını incele ve aktarmak istediğin dönemleri seç.",
  ],
  bloke: [
    "İlandan doluluk getir",
    "Dolulukları analiz et",
    "Kapalı tarihleri bir kez aktarır. Otomatik eşitleme için iCal sekmesini kullan.",
  ],
};

export function messageFor(error) {
  const status = error?.response?.status;
  if (status === 409)
    return errorText(error) + " Güncel kayıtları kontrol edip yeniden önizle.";
  if (status === 429)
    return "Çok fazla istek gönderildi. Biraz bekleyip tekrar dene.";
  if (status === 504 || error?.code === "ECONNABORTED")
    return "İstek zaman aşımına uğradı.";
  if (status >= 500)
    return "Sunucu işlemi tamamlayamadı (HTTP " + status + ").";
  return errorText(error);
}

export function Feedback({ error, children }) {
  const Icon = error ? AlertCircle : CheckCircle2;
  return (
    <div
      role={error ? "alert" : "status"}
      className={
        "flex items-start gap-2 rounded-xl p-3 text-sm break-words " +
        (error ? "bg-red-50 text-red-800" : "bg-teal-50 text-teal-900")
      }
    >
      <Icon size={17} className="mt-0.5 shrink-0" />
      <div className="min-w-0">{children}</div>
    </div>
  );
}

export function Warnings({ items = [], unmatched = [] }) {
  const notes = [
    ...new Set(items.filter((x) => typeof x === "string" && x.trim())),
  ];
  const review = notes.filter(
    (x) =>
      !/^DEBUG\b/i.test(x) &&
      (!/^(V\d+:|İlk HTML|Bazı büyük ağ)/i.test(x) ||
        /eksik|atlandı|hata|doldu|tamamlanamadı|kontrol|çakış/i.test(x)),
  );
  const rest = notes.filter((x) => !review.includes(x));
  if (!notes.length && !unmatched.length) return null;
  return (
    <div className="space-y-2 text-sm">
      {(review.length > 0 || unmatched.length > 0) && (
        <details
          open
          className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-amber-950"
        >
          <summary className="cursor-pointer font-semibold">
            Kontrol edilecekler ({review.length + (unmatched.length ? 1 : 0)})
          </summary>
          <ul className="mt-2 max-h-52 list-disc space-y-1 overflow-auto pl-5 leading-6 break-words">
            {unmatched.length > 0 && (
              <li>Katalogda eşleşmeyen özellikler — {unmatched.join(", ")}</li>
            )}
            {review.map((x) => (
              <li key={x}>{x.replace(tag, "").trim()}</li>
            ))}
          </ul>
        </details>
      )}
      {rest.length > 0 && (
        <details className="text-xs text-slate-500">
          <summary className="cursor-pointer">
            Teknik ayrıntılar ({rest.length})
          </summary>
          <ul className="mt-2 max-h-40 space-y-1 overflow-auto break-all">
            {rest.map((x) => (
              <li key={x}>{x}</li>
            ))}
          </ul>
        </details>
      )}
    </div>
  );
}

export default function ListingAssistant({
  mode,
  defaultUrl = "",
  disabled = false,
  onResult,
  canReplace,
  hasDraft = false,
  onBusy,
  children,
}) {
  const [heading, action, hint] = modes[mode];
  const [typed, setTyped] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const request = useRef(null);
  const value = typed ?? defaultUrl;
  const field = "ai-url-" + mode;
  useEffect(() => () => request.current?.abort(), []);

  async function run(event) {
    event.preventDefault();
    if (request.current || disabled) return;
    const url = value.trim();
    if (!checkUrl(url)) {
      setError("Geçerli bir HTTPS ilan bağlantısı gir.");
      return;
    }
    if (
      hasDraft &&
      !window.confirm(
        "Yeni analiz başarılı olursa mevcut dönem taslağın değişecek. Devam edilsin mi?",
      )
    )
      return;
    if (canReplace && !canReplace(url)) return;
    const controller = new AbortController();
    request.current = controller;
    setTyped(url);
    setBusy(true);
    onBusy?.(true);
    setError("");
    try {
      const data = await analyzeVilla(
        {
          url,
          bilgileriCek: mode === "info",
          fiyatlariCek: mode === "fiyat",
          takvimiCek: mode === "bloke",
        },
        controller.signal,
      );
      if (controller.signal.aborted) return;
      if (!data || typeof data !== "object")
        throw new Error("İlan yanıtı okunamadı.");
      const source =
        typeof data.kaynakUrl === "string" && checkUrl(data.kaynakUrl)
          ? data.kaynakUrl
          : url;
      onResult(
        {
          ...data,
          uyarilar: Array.isArray(data.uyarilar) ? data.uyarilar : [],
        },
        source,
      );
    } catch (err) {
      if (!controller.signal.aborted) setError(messageFor(err));
    } finally {
      if (request.current === controller && !controller.signal.aborted) {
        request.current = null;
        setBusy(false);
        onBusy?.(false);
      }
    }
  }

  function stop() {
    request.current?.abort();
    request.current = null;
    setBusy(false);
    onBusy?.(false);
    setError("");
  }

  return (
    <section className="min-w-0 space-y-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6">
      <form onSubmit={run} noValidate className="space-y-4">
        <div className="flex items-start gap-3">
          <div className="grid size-10 shrink-0 place-items-center rounded-xl bg-blue-50 text-blue-600">
            <Sparkles size={20} />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="font-bold text-slate-900">{heading}</h2>
              <span className="rounded-md bg-teal-50 px-2 py-0.5 text-[11px] font-bold text-teal-800">
                Yapay zekâ
              </span>
            </div>
            <p className="mt-1 text-sm leading-5 text-slate-500">{hint}</p>
          </div>
        </div>
        <div className="flex flex-col gap-2 sm:flex-row">
          <div className="relative min-w-0 flex-1">
            <label htmlFor={field} className="sr-only">
              İlan bağlantısı
            </label>
            <Link2 className="absolute top-3 left-3 text-slate-400" size={19} />
            <input
              id={field}
              type="url"
              autoComplete="off"
              disabled={busy || disabled}
              placeholder="https://…/villa-adi"
              value={value}
              onChange={(e) => {
                setTyped(e.target.value);
                setError("");
              }}
              className="h-11 w-full min-w-0 rounded-xl border border-slate-200 bg-white pr-3 pl-10 text-sm text-slate-900 outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-50 disabled:bg-slate-50"
            />
          </div>
          {busy ? (
            <button type="button" onClick={stop} className={secondary}>
              <Loader2 size={16} className="animate-spin" /> Analizi durdur
            </button>
          ) : (
            <button
              type="submit"
              disabled={disabled || !value.trim()}
              className={primary}
            >
              <Sparkles size={16} />
              {action}
            </button>
          )}
        </div>
      </form>
      {busy && (
        <p role="status" className="text-sm text-blue-700">
          İlan inceleniyor. Bu işlem birkaç dakika sürebilir.
        </p>
      )}
      {error && <Feedback error>{error}</Feedback>}
      {children}
    </section>
  );
}
