"use client";

import {
  CalendarDays,
  FolderOpen,
  Link2,
  Loader2,
  Sparkles,
} from "lucide-react";
import { input, panel, primary, secondary, tag } from "./shared";

const modes = [
  ["ical", "iCal bağla"],
  ["web", "İlandan al"],
  ["skip", "Daha sonra"],
];

export default function Sources({
  source,
  update,
  locked,
  busy,
  onAnalyze,
  onDrive,
  onCancel,
  hasDrive,
}) {
  const analyzing = busy === "web" || busy === "both";
  const listing = busy === "drive" || busy === "both";

  return (
    <section className={panel + " overflow-hidden"}>
      <header className="relative overflow-hidden page-banner px-5 py-6 text-white sm:px-7">
        <svg
          viewBox="0 0 330 120"
          fill="none"
          aria-hidden="true"
          className="pointer-events-none absolute bottom-0 right-0 hidden h-full text-teal-100/60 md:block"
        >
          <circle cx="240" cy="55" r="32" fill="#fde5a9" opacity=".83" />
          <path
            d="M0 101Q60 71 108 79T191 80T330 52V120H0Z"
            fill="#81d9cf"
            opacity=".15"
          />
          <g stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round">
            <path d="M20 108H316M68 108V70H168V108M83 107V81H130V108M106 81V107M168 108V52H254V108M155 52H266L249 45H172ZM56 70H175M184 62H238V79H184ZM210 62V78M183 108V89H241V108M201 89V108M222 89V108" />
            <path d="M283 108V77M269 77Q268 58 282 51Q304 69 293 82Q283 91 269 77ZM40 115H200M230 115H296M121 27Q128 26 131 32Q134 24 142 25" />
          </g>
        </svg>
        <div className="relative max-w-md">
          <div className="flex items-center gap-2 text-xs font-semibold tracking-wide text-teal-200">
            <Sparkles size={15} /> AI ve Otomasyonlar
          </div>
          <h1 className="mt-2 text-2xl font-bold tracking-tight">
            Villa ekleme otomasyonu
          </h1>
          <p className="mt-1 text-sm text-slate-200">
            Bağlantıları ekle, taslağı düzenle ve tek seferde kaydet.
          </p>
        </div>
      </header>

      <fieldset
        disabled={Boolean(busy)}
        className="min-w-0 space-y-5 p-5 sm:p-7"
      >
        <div>
          <label
            htmlFor="listing-url"
            className="text-sm font-bold text-slate-800"
          >
            Villa ilanı
          </label>
          <div className="mt-2 flex flex-col gap-2 sm:flex-row">
            <div className="relative min-w-0 flex-1">
              <Link2
                className="absolute left-3 top-3 text-slate-400"
                size={19}
              />
              <input
                id="listing-url"
                type="url"
                value={source.url}
                readOnly={locked}
                onChange={(e) => update("url", e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") onAnalyze();
                }}
                className={input + " pl-10 read-only:bg-slate-50"}
                placeholder="https://ornek.com/villa-adi"
              />
            </div>
            <button type="button" className={primary} onClick={onAnalyze}>
              {analyzing ? (
                <Loader2 size={18} className="animate-spin" />
              ) : (
                <Sparkles size={18} />
              )}
              {analyzing
                ? "Analiz ediliyor…"
                : locked
                  ? "Yeniden analiz et"
                  : "İlanı analiz et"}
            </button>
          </div>
          <div className="mt-3 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-slate-700">
            {[
              ["info", "Villa bilgilerini getir"],
              ["price", "Fiyatları getir"],
            ].map(([key, text]) => (
              <label
                key={key}
                className="flex cursor-pointer items-center gap-2"
              >
                <input
                  type="checkbox"
                  className="size-4 accent-blue-600"
                  checked={source[key]}
                  onChange={(e) => update(key, e.target.checked)}
                />
                {text}
              </label>
            ))}
            {locked && (
              <span className="text-xs text-slate-500">
                Başka bir ilan için taslağı sıfırla.
              </span>
            )}
          </div>
        </div>

        <div className="grid gap-6 border-t border-slate-100 pt-5 lg:grid-cols-2">
          <div className="min-w-0">
            <div className="flex items-center gap-2 text-sm font-bold text-slate-800">
              <CalendarDays size={17} className="text-blue-600" /> Doluluk
              kaynağı
            </div>
            <div
              role="group"
              aria-label="Doluluk kaynağı"
              className="my-3 grid grid-cols-3 rounded-xl bg-slate-100 p-1"
            >
              {modes.map(([key, label]) => (
                <button
                  type="button"
                  key={key}
                  aria-pressed={source.mode === key}
                  onClick={() => update("mode", key)}
                  className={
                    "rounded-lg px-1 py-2 text-xs font-semibold transition sm:text-sm " +
                    (source.mode === key
                      ? "bg-white text-blue-700 shadow-sm"
                      : "text-slate-600 hover:text-blue-600")
                  }
                >
                  {label}
                </button>
              ))}
            </div>
            {source.mode === "ical" && (
              <input
                id="ical-url"
                type="url"
                autoComplete="off"
                aria-label="iCal bağlantısı"
                className={input}
                placeholder="https://ornek.com/takvim.ics"
                value={source.ical}
                onChange={(e) => update("ical", e.target.value)}
              />
            )}
            <p className="mt-2 text-xs leading-5 text-slate-500">
              {source.mode === "ical" &&
                "Önerilen yöntem. iCal kayıttan sonra eşitlenir. Boş bırakırsan takvim atlanır."}
              {source.mode === "web" &&
                "Analiz sırasında ilandaki kapalı tarihleri de getir. Takvim sekmesinde düzenleyebilirsin."}
              {source.mode === "skip" &&
                "Bu villaya takvim bağlantısı ve kapalı tarih eklenmeyecek."}
            </p>
          </div>
          <div className="min-w-0">
            <label
              htmlFor="drive-url"
              className="flex items-center gap-2 text-sm font-bold text-slate-800"
            >
              <FolderOpen size={17} className="text-teal-600" /> Google Drive
              fotoğrafları
            </label>
            <p className="my-3 flex items-center text-xs leading-5 text-slate-500 lg:min-h-11">
              Herkese açık bir klasör ekle. Alt klasörlerdeki fotoğrafları da
              listeleyebilirsin.
            </p>
            <div className="flex items-center gap-2">
              <input
                id="drive-url"
                type="url"
                className={input}
                placeholder="https://drive.google.com/drive/folders/…"
                value={source.drive}
                onChange={(e) => update("drive", e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") onDrive();
                }}
              />
              <button
                type="button"
                className={secondary}
                disabled={!source.drive.trim()}
                onClick={onDrive}
              >
                {listing && <Loader2 size={15} className="animate-spin" />}
                {hasDrive ? "Yenile" : "Listele"}
              </button>
            </div>
            <p className="mt-2 text-xs leading-5 text-slate-500">
              İsteğe bağlı · En fazla 99 fotoğraf ve 500 MiB
            </p>
          </div>
        </div>
      </fieldset>
      {busy && (
        <div
          role="status"
          className="flex items-center justify-between gap-3 bg-blue-50 px-6 py-3 text-sm text-blue-800"
        >
          <span>
            {analyzing
              ? "İlan inceleniyor. Bu işlem birkaç dakika sürebilir."
              : "Klasör taranıyor…"}
          </span>
          <button
            type="button"
            onClick={onCancel}
            className="shrink-0 font-semibold"
          >
            Durdur
          </button>
        </div>
      )}
    </section>
  );
}

export function AnalysisNotes({ notes, unmatched }) {
  const debug = /^(DEBUG\b|V\d+:|İlk HTML|Bazı büyük ağ)/i;
  const visible = notes.filter(
    (text) =>
      !debug.test(text) ||
      /süresi doldu|tamamlanamadı|eksik olabilir/i.test(text),
  );
  const technical = notes.filter((text) => !visible.includes(text));
  if (!notes.length && !unmatched.length) return null;

  return (
    <details className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-950">
      <summary className="cursor-pointer font-semibold">
        Analiz notları · {visible.length} uyarı · {unmatched.length} eşleşmeyen
        özellik
      </summary>
      {unmatched.length > 0 && (
        <p className="mt-3">Katalogda eşleşmeyenler — {unmatched.join(", ")}</p>
      )}
      <ul className="mt-2 list-disc space-y-1 pl-5">
        {visible.map((text) => (
          <li key={text}>{text.replace(tag, "")}</li>
        ))}
      </ul>
      {technical.length > 0 && (
        <details className="mt-3 text-xs text-slate-600">
          <summary className="cursor-pointer">
            Teknik ayrıntılar ({technical.length})
          </summary>
          <ul className="mt-2 max-h-56 space-y-1 overflow-auto break-words">
            {technical.map((text) => (
              <li key={text}>{text}</li>
            ))}
          </ul>
        </details>
      )}
    </details>
  );
}
