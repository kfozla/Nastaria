"use client";

import { Thumbnail, JobStatus } from "@/components/emlak/drive/DriveStatus";
import {
  maxBytes,
  maxCount,
  pageSize,
  primary,
  secondary,
  input,
  validFolder,
  formatBytes,
  bytesOf,
} from "@/components/emlak/drive/driveUtils";
import { useEffect, useRef, useState } from "react";
import {
  Check,
  ChevronLeft,
  ChevronRight,
  CloudDownload,
  ExternalLink,
  FolderOpen,
  Link2,
  Loader2,
  Search,
} from "lucide-react";
import { previewDrive } from "@/app/services/villaOtomasyon.service";
import useDriveJob, { driveError } from "./useDriveJob";

export default function DrivePhotos({
  emlakId,
  disabled,
  busy,
  setBusy,
  setSource,
  refresh,
  changedOrder,
}) {
  const [url, setUrl] = useState("");
  const [files, setFiles] = useState(null);
  const [ids, setIds] = useState(new Set());
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const request = useRef(null);
  const status = useRef(null);
  const grid = useRef(null);

  function goTo(index) {
    setPage(index);
    grid.current?.scrollIntoView({ block: "start" });
  }
  const transfer = useDriveJob({ emlakId, setBusy, setSource, refresh });

  useEffect(() => () => request.current?.abort(), []);

  const selected = (files || []).filter((file) => ids.has(file.id));
  const bytes = bytesOf(selected);
  const needle = query.trim().toLocaleLowerCase("tr-TR");
  const matches = (files || []).filter((file) =>
    [file.ad, file.klasorYolu]
      .join(" ")
      .toLocaleLowerCase("tr-TR")
      .includes(needle),
  );
  const pages = Math.ceil(matches.length / pageSize);
  const visible = matches.slice(page * pageSize, (page + 1) * pageSize);
  const all = matches.length > 0 && matches.every((file) => ids.has(file.id));

  function changeUrl(value) {
    setUrl(value);
    setFiles(null);
    setIds(new Set());
    setError("");
    transfer.reset();
  }

  function selectMany(list, current) {
    const next = new Set(current.map((item) => item.id));
    let total = bytesOf(current);
    let excluded = 0;
    for (const item of list) {
      if (next.has(item.id)) continue;
      const size = Number(item.boyut);
      if (next.size >= maxCount || total + size > maxBytes) {
        excluded++;
        continue;
      }
      total += size;
      next.add(item.id);
    }
    setIds(next);
    setError(
      excluded
        ? excluded +
            " dosya aktarım sınırına takıldı. Kalanları sonraki aktarımda seçebilirsin."
        : "",
    );
  }

  async function listFiles(event) {
    event.preventDefault();
    if (busy || request.current) return;
    if (!validFolder(url.trim())) {
      setError(
        "Google Drive klasörünün paylaşım linkini gir. Tek dosya bağlantıları desteklenmiyor.",
      );
      return;
    }

    const controller = new AbortController();
    request.current = controller;
    setLoading(true);
    setError("");
    transfer.reset();

    try {
      const data = await previewDrive(url.trim(), controller.signal);
      if (controller.signal.aborted) return;
      if (!Array.isArray(data?.dosyalar)) {
        setError("Klasör içeriği okunamadı.");
        return;
      }
      const unique = [
        ...new Map(
          data.dosyalar
            .filter((file) => file?.id)
            .map((file) => [file.id, file]),
        ).values(),
      ];
      setFiles(unique);
      setQuery("");
      setPage(0);
      if (files) {
        selectMany(
          unique.filter((item) => ids.has(item.id)),
          [],
        );
      } else {
        selectMany(unique, []);
      }
    } catch (err) {
      if (!controller.signal.aborted)
        setError(
          driveError(err, "Klasör açılamadı. Paylaşım izinlerini kontrol et."),
        );
    } finally {
      if (request.current === controller) {
        request.current = null;
        setLoading(false);
      }
    }
  }

  function toggle(file) {
    if (!ids.has(file.id)) return selectMany([file], selected);
    const next = new Set(ids);
    next.delete(file.id);
    setIds(next);
    setError("");
  }

  function toggleMatches() {
    if (!all) return selectMany(matches, selected);
    const next = new Set(ids);
    for (const item of matches) next.delete(item.id);
    setIds(next);
    setError("");
  }

  async function submit() {
    if (
      loading ||
      busy ||
      disabled ||
      changedOrder ||
      !ids.size ||
      ids.size > maxCount ||
      bytes > maxBytes
    )
      return;
    setError("");
    status.current?.scrollIntoView({ block: "start" });
    const started = await transfer.start(url.trim(), [...ids]);
    if (started) setIds(new Set());
  }

  return (
    <div className="space-y-4 p-4 sm:p-6">
      <form onSubmit={listFiles} className="space-y-2">
        <label
          htmlFor="drive-folder"
          className="text-sm font-semibold text-slate-800"
        >
          Google Drive klasör bağlantısı
        </label>
        <div className="flex flex-col gap-2 sm:flex-row">
          <div className="relative min-w-0 flex-1">
            <Link2 size={19} className="absolute left-3 top-3 text-slate-400" />
            <input
              id="drive-folder"
              className={input}
              value={url}
              onChange={(e) => changeUrl(e.target.value)}
              autoComplete="off"
              type="url"
              placeholder="https://drive.google.com/drive/folders/…"
              disabled={loading || busy}
              required
            />
          </div>
          <button
            type="submit"
            className={primary}
            disabled={busy || loading || !url.trim()}
          >
            {loading ? (
              <Loader2 size={17} className="animate-spin" />
            ) : (
              <FolderOpen size={17} />
            )}
            {loading
              ? "Taranıyor…"
              : files
                ? "Listeyi yenile"
                : "Fotoğrafları listele"}
          </button>
        </div>
        <p className="text-xs leading-5 text-slate-500">
          Bağlantıya sahip herkesin görüntüleyebildiği bir klasör kullan. Alt
          klasörler de taranır. Tek aktarımda en fazla 99 fotoğraf ve 500 MiB
          seçebilirsin.
        </p>
      </form>

      <div ref={status} className="scroll-mt-28">
        <JobStatus transfer={transfer} busy={busy} />
      </div>
      {error && (
        <p
          role="alert"
          className="rounded-xl bg-amber-50 p-3 text-sm text-amber-900"
        >
          {error}
        </p>
      )}
      {files?.length === 0 && (
        <div className="rounded-xl bg-slate-50 p-6 text-center text-sm text-slate-600">
          Bu klasörde uygun fotoğraf bulunamadı. JPEG, PNG veya WebP dosyalarını
          ve paylaşım iznini kontrol et.
        </div>
      )}

      {files?.length > 0 && (
        <fieldset
          ref={grid}
          className="scroll-mt-24 min-w-0 space-y-4 border-t border-slate-100 pt-4"
          disabled={busy || loading}
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="relative w-full sm:max-w-xs">
              <Search
                className="absolute left-3 top-3 text-slate-400"
                size={18}
              />
              <input
                type="search"
                aria-label="Fotoğraf ara"
                className={input}
                value={query}
                placeholder="Dosya veya klasör ara"
                onChange={(e) => {
                  setQuery(e.target.value);
                  setPage(0);
                }}
              />
            </div>
            <div className="flex flex-wrap items-center gap-4 text-xs font-semibold">
              <span className="text-slate-500">{matches.length} fotoğraf</span>
              <button
                type="button"
                disabled={!matches.length}
                className="text-blue-700"
                onClick={toggleMatches}
              >
                {all
                  ? "Seçimi kaldır"
                  : needle
                    ? "Sonuçları seç"
                    : "Tümünü seç"}
              </button>
              {ids.size > 0 && (needle || !all) && (
                <button
                  type="button"
                  className="text-slate-600"
                  onClick={() => {
                    setIds(new Set());
                    setError("");
                  }}
                >
                  Tüm seçimi temizle
                </button>
              )}
            </div>
          </div>

          {!matches.length && (
            <p className="py-4 text-center text-sm text-slate-500">
              Aramayla eşleşen fotoğraf yok.
            </p>
          )}
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6">
            {visible.map((file) => {
              const active = ids.has(file.id);
              return (
                <div key={file.id} className="relative min-w-0">
                  <button
                    type="button"
                    aria-pressed={active}
                    aria-label={file.ad}
                    title={[file.klasorYolu, file.ad]
                      .filter(Boolean)
                      .join(" / ")}
                    onClick={() => toggle(file)}
                    className={
                      "group w-full min-w-0 rounded-2xl border p-1 text-left transition " +
                      (active
                        ? "border-blue-500 bg-blue-50 ring-1 ring-blue-500"
                        : "border-slate-200 bg-white hover:border-blue-300")
                    }
                  >
                    <div className="relative aspect-[4/3] overflow-hidden rounded-xl bg-slate-100">
                      <Thumbnail file={file} />
                      <span
                        className={
                          "absolute right-2 top-2 grid size-5 place-items-center rounded-md border shadow-sm " +
                          (active
                            ? "border-blue-600 bg-blue-600 text-white"
                            : "border-white bg-white/80")
                        }
                      >
                        {active && <Check size={14} strokeWidth={3} />}
                      </span>
                    </div>
                    <span className="mt-2 block truncate px-1 text-xs font-semibold text-slate-800">
                      {file.ad}
                    </span>
                    <span className="flex gap-1 p-1 text-[11px] text-slate-500">
                      <span className="truncate">
                        {file.klasorYolu || "Drive"}
                      </span>
                      <span className="shrink-0">
                        · {formatBytes(file.boyut)}
                      </span>
                    </span>
                  </button>
                  <a
                    href={
                      "https://drive.google.com/file/d/" +
                      encodeURIComponent(file.id) +
                      "/view"
                    }
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={file.ad + " dosyasını Drive’da aç"}
                    title="Drive’da aç"
                    className="absolute left-3 top-3 rounded-lg bg-slate-950/60 p-1.5 text-white hover:bg-slate-900"
                  >
                    <ExternalLink size={14} />
                  </a>
                </div>
              );
            })}
          </div>
          {pages > 1 && (
            <div className="flex items-center justify-center gap-3 text-xs text-slate-600">
              <button
                type="button"
                aria-label="Önceki sayfa"
                className={secondary}
                disabled={!page}
                onClick={() => goTo(page - 1)}
              >
                <ChevronLeft size={16} />
              </button>
              {page + 1} / {pages}
              <button
                type="button"
                aria-label="Sonraki sayfa"
                className={secondary}
                disabled={page + 1 >= pages}
                onClick={() => goTo(page + 1)}
              >
                <ChevronRight size={16} />
              </button>
            </div>
          )}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-slate-50 p-4">
            <div>
              <p className="text-sm font-bold text-slate-900">
                {ids.size} / {files.length} seçildi · {formatBytes(bytes)}
              </p>
              <p className="mt-1 text-xs text-slate-500">
                Seçilenler mevcut galeriye eklenir. Drive dosyaları korunur.
              </p>
            </div>
            <button
              type="button"
              className={primary}
              onClick={submit}
              disabled={!ids.size || disabled || changedOrder}
            >
              <CloudDownload size={18} /> Galeriye aktar
            </button>
          </div>
        </fieldset>
      )}
    </div>
  );
}
