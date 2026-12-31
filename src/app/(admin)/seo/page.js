"use client";

import Image from "next/image";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  CheckCircle2,
  ChevronRight,
  CircleDashed,
  Eye,
  FileDown,
  Globe2,
  House,
  ImageIcon,
  Loader2,
  PencilLine,
  RefreshCw,
  Search,
  Sparkles,
  SquarePen,
} from "lucide-react";
import PageBanner, { BannerAction } from "@/components/common/PageBanner";
import Pagination from "@/components/common/Pagination";
import { SeoBadge } from "@/components/seo/SeoEditor";
import api from "@/app/lib/apiClient";

const groups = [
  ["", "Tüm villalar", House, "bg-blue-50 text-blue-700"],
  ["tam", "Tamamlandı", CheckCircle2, "bg-emerald-50 text-emerald-700"],
  ["eksik", "Eksik", SquarePen, "bg-amber-50 text-amber-700"],
  ["yok", "Oluşturulmadı", CircleDashed, "bg-slate-100 text-slate-600"],
];
const operations = {
  eksik: "AI ile eksikleri tamamla",
  yenile: "AI ile metinleri yeniden yaz",
  ac: "İndekslemeyi aç",
  kapat: "İndekslemeyi kapat",
};
const blank = {
  q: "",
  bolge: "",
  yayin: "",
  indeks: "",
  durum: "",
  duplicate: "",
};
const input =
  "h-10 min-w-0 rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-700 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100";
const action =
  "inline-flex min-h-10 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50";
const primary =
  "inline-flex min-h-10 items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50";
const check = "size-4 shrink-0 rounded accent-blue-600";
const size = 20;
function normalize(v) {
  return (v || "").trim().replace(/\s+/g, " ").toLocaleLowerCase("tr-TR");
}
function markDuplicates(data) {
  const count = { baslik: new Map(), aciklama: new Map() };
  for (const row of data)
    for (const [k, m] of Object.entries(count)) {
      const v = normalize(row[k]);
      if (v) m.set(v, (m.get(v) || 0) + 1);
    }
  return data.map((r) => ({
    ...r,
    duplicates: Object.keys(count).filter(
      (k) => count[k].get(normalize(r[k])) > 1,
    ),
  }));
}
function Row({ item: r, url, selected, toggle }) {
  const missing = [
    !r.slug && "Adres",
    !r.baslik && "Başlık",
    !r.aciklama && "Açıklama",
    !r.h1 && "H1",
  ].filter(Boolean);
  const href = "/emlaklar/" + r.id;
  return (
    <li
      className={
        "grid min-w-0 items-center gap-3 border-b border-slate-100 p-4 last:border-0 xl:grid-cols-[minmax(220px,1.2fr)_minmax(180px,1fr)_155px_112px] " +
        (selected ? "bg-blue-50/60" : "hover:bg-slate-50/70")
      }
    >
      <div className="flex min-w-0 items-center gap-3">
        <input
          className={check}
          type="checkbox"
          aria-label={r.ad + " seç"}
          checked={selected}
          onChange={() => toggle(r.id)}
        />
        <div className="grid h-14 w-20 shrink-0 place-items-center overflow-hidden rounded-xl bg-slate-100 text-slate-400">
          {url ? (
            <Image
              unoptimized
              width={160}
              height={112}
              src={url}
              loading="lazy"
              alt=""
              className="size-full object-cover"
            />
          ) : (
            <ImageIcon size={20} />
          )}
        </div>
        <div className="min-w-0">
          <Link
            prefetch={false}
            href={href + "#seo"}
            className="block truncate text-sm font-bold text-slate-900 hover:text-blue-700"
          >
            {r.ad}
          </Link>
          <p className="mt-1 truncate text-xs text-slate-500">
            {r.bolge} · {r.yayinda ? "Yayında" : "Taslak"}
          </p>
        </div>
      </div>
      <div className="min-w-0 space-y-1">
        <p
          className="truncate text-sm font-medium text-slate-800"
          title={r.baslik}
        >
          {r.baslik || "Başlık girilmedi"}
        </p>
        <p className="truncate text-xs text-blue-700" title={r.slug}>
          {r.slug ? "/" + r.slug : "Adres hazırlanıyor"}
        </p>
        {!!missing.length && (
          <p className="text-xs text-slate-500">Eksik · {missing.join(", ")}</p>
        )}
        {r.duplicates.length > 0 && (
          <p title={r.aciklama} className="text-xs font-medium text-amber-700">
            Tekrarlanan{" "}
            {r.duplicates
              .map((k) => (k === "baslik" ? "başlık" : "açıklama"))
              .join(" ve ")}
          </p>
        )}
      </div>
      <div className="flex flex-wrap items-center gap-2 xl:flex-col xl:items-start">
        <SeoBadge value={r.durum} />
        <span className="text-xs text-slate-500">
          {r.indeks ? "Index" : "Noindex"}
        </span>
      </div>
      <div className="flex items-center justify-end gap-2">
        <Link
          className={action}
          prefetch={false}
          aria-label={r.ad + " SEO görüntüle"}
          title="Görüntüle"
          href={href + "#seo"}
        >
          <Eye size={17} />
        </Link>
        <Link
          className={action}
          prefetch={false}
          aria-label={r.ad + " SEO düzenle"}
          title="Düzenle"
          href={href + "/duzenle#seo"}
        >
          <PencilLine size={17} />
        </Link>
      </div>
    </li>
  );
}
async function list() {
  const { data } = await api.get("/seo", { timeout: 30000 });
  return markDuplicates(data);
}
function coverLoader(ids, set) {
  const controller = new AbortController();
  if (ids)
    api
      .post("/seo/kapaklar", ids.split(",").map(Number), {
        signal: controller.signal,
      })
      .then((r) => set(r.data))
      .catch(() => {
        if (!controller.signal.aborted) set({});
      });
  return () => controller.abort();
}
export default function SeoPage() {
  const [rows, setRows] = useState([]),
    [filters, setFilters] = useState(blank),
    [page, setPage] = useState(1);
  const [selected, setSelected] = useState([]),
    [covers, setCovers] = useState({});
  const [loading, setLoading] = useState(true),
    [error, setError] = useState(""),
    [revision, setRevision] = useState(0);
  const [operation, setOperation] = useState("eksik"),
    [busy, setBusy] = useState(false),
    [exporting, setExporting] = useState(false);
  const [progress, setProgress] = useState(null);
  const stop = useRef(false);
  useEffect(() => {
    let active = true;
    list()
      .then((data) => {
        if (active) setRows(data);
      })
      .catch(() => {
        if (active) setError("SEO kayıtları alınamadı. Yeniden deneyin.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
      stop.current = true;
    };
  }, [revision]);
  const regions = useMemo(
    () =>
      [
        ...new Map(rows.map((r) => [String(r.bolgeId), r.bolge])).entries(),
      ].sort((a, b) => (a[1] || "").localeCompare(b[1], "tr")),
    [rows],
  );
  const visible = useMemo(
    () =>
      rows.filter(
        (r) =>
          (!filters.durum || r.durum === filters.durum) &&
          (!filters.bolge || String(r.bolgeId) === filters.bolge) &&
          (!filters.yayin || String(r.yayinda) === filters.yayin) &&
          (!filters.indeks || String(r.indeks) === filters.indeks) &&
          (!filters.duplicate || r.duplicates.includes(filters.duplicate)) &&
          (!filters.q ||
            normalize(
              [r.ad, r.slug, r.baslik, r.aciklama, r.h1].join(" "),
            ).includes(normalize(filters.q))),
      ),
    [filters, rows],
  );
  const activePage = Math.min(
    page,
    Math.max(1, Math.ceil(visible.length / size)),
  );
  const items = visible.slice((activePage - 1) * size, activePage * size);
  const ids = items.map((r) => r.id).join(",");
  useEffect(() => coverLoader(ids, setCovers), [ids, revision]);
  function filter(patch) {
    setFilters({ ...filters, ...patch });
    setPage(1);
    setSelected([]);
  }
  function reload() {
    setLoading(true);
    setError("");
    setSelected([]);
    setRevision((n) => n + 1);
  }
  function toggle(id) {
    setSelected((old) =>
      old.includes(id) ? old.filter((i) => i !== id) : [...old, id],
    );
  }
  const all = items.length > 0 && items.every((r) => selected.includes(r.id));
  const picked = rows.filter((r) => selected.includes(r.id));
  async function download() {
    setError("");
    setExporting(true);
    try {
      const { data } = await api.post(
        "/seo/excel",
        (picked.length ? picked : visible).map((x) => x.id),
        { responseType: "blob", timeout: 90000 },
      );
      const a = document.createElement("a");
      a.href = URL.createObjectURL(data);
      a.download = "villa-seo.xlsx";
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 30000);
    } catch {
      setError("Excel dosyası oluşturulamadı.");
    } finally {
      setExporting(false);
    }
  }
  async function run(targets, mode) {
    if (busy || !targets.length) return;
    const ai = mode === "eksik" || mode === "yenile";
    const info = ai
      ? (mode === "yenile"
          ? "Mevcut SEO ve sosyal medya metinleri değiştirilecek."
          : "Dolu metinler korunacak.") +
        " AI bütçesi kullanılır. Üretilen metinler tek tek incelenmeden kaydedilir."
      : mode === "kapat"
        ? "Site haritasından da çıkarılacak."
        : "Site haritası tercihi değişmeyecek.";
    if (
      !window.confirm(
        targets.length +
          " villa · " +
          operations[mode] +
          "\n\n" +
          info +
          "\n\nDevam edilsin mi?",
      )
    )
      return;
    stop.current = false;
    setBusy(true);
    setError("");
    const p = {
      mode,
      total: targets.length,
      ok: 0,
      skip: 0,
      failed: [],
      pending: targets.length,
    };
    setProgress({ ...p });
    for (const row of targets) {
      if (stop.current) break;
      try {
        const { data } = await api.post(
          "/seo/" + row.id + "/uygula",
          { islem: mode, surum: row.surum },
          { timeout: 125000 },
        );
        if (data.atlandi) p.skip++;
        else p.ok++;
      } catch (e) {
        p.failed = [
          ...p.failed,
          {
            id: row.id,
            ad: row.ad,
            message:
              e.response?.data?.message ||
              "Sonuç doğrulanamadı. Yeniden denemeden önce kaydı kontrol edin.",
          },
        ];
        if (
          e.response?.data?.butce ||
          !e.response ||
          [401, 403, 429, 502, 503, 504].includes(e.response.status)
        )
          stop.current = true;
      }
      p.pending--;
      setProgress({ ...p });
    }
    setSelected(targets.slice(targets.length - p.pending).map((x) => x.id));
    try {
      setRows(await list());
    } catch {
      setError(
        "İşlem sonrası liste alınamadı. Tekrar işlem yapmadan önce yenileyin.",
      );
    } finally {
      setBusy(false);
    }
  }
  const locked = busy || loading;
  return (
    <main className="min-w-0 space-y-5">
      <PageBanner
        eyebrow="Portföy yönetimi"
        title="SEO Yönetimi"
        icon={Globe2}
        description="Villa adreslerini ve arama görünümünü yönetin. Tamamlanan villalarda adres, SEO başlığı, açıklama ve H1 bulunur."
      >
        <BannerAction
          icon={RefreshCw}
          secondary
          disabled={locked}
          onClick={reload}
        >
          Yenile
        </BannerAction>
        <BannerAction
          icon={FileDown}
          disabled={locked || exporting || !visible.length}
          onClick={download}
        >
          {exporting
            ? "Hazırlanıyor…"
            : selected.length
              ? "Seçimi indir"
              : "Excel’e aktar"}
        </BannerAction>
      </PageBanner>
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {groups.map(([key, label, Icon, color]) => (
          <button
            key={key}
            disabled={locked}
            aria-pressed={filters.durum === key}
            onClick={() => filter(key ? { durum: key } : blank)}
            className={
              "flex min-w-0 flex-wrap items-center gap-3 rounded-2xl border bg-white p-3 text-left shadow-sm sm:p-4 " +
              (filters.durum === key
                ? "border-blue-500 ring-1 ring-blue-500"
                : "border-slate-200 hover:border-blue-300")
            }
          >
            <span className={"rounded-xl p-2.5 " + color}>
              <Icon size={20} />
            </span>
            <span>
              <span className="block text-xs font-medium text-slate-500">
                {label}
              </span>
              <strong className="text-2xl text-slate-900">
                {loading
                  ? "…"
                  : key
                    ? rows.filter((r) => r.durum === key).length
                    : rows.length}
              </strong>
            </span>
          </button>
        ))}
      </div>
      {error && (
        <p
          role="alert"
          className="rounded-xl bg-rose-50 p-4 text-sm text-rose-800"
        >
          {error}
        </p>
      )}
      <section className="min-w-0 rounded-2xl border border-slate-200 bg-white shadow-sm">
        <fieldset
          disabled={locked}
          className="grid min-w-0 gap-3 p-4 sm:grid-cols-2 xl:grid-cols-[minmax(170px,1.6fr)_1fr_1fr_1fr_1.2fr_auto]"
        >
          <label className="relative min-w-0">
            <Search
              size={16}
              className="absolute left-3 top-3 text-slate-400"
            />
            <input
              type="search"
              aria-label="Villa ara"
              value={filters.q}
              placeholder="Villa, adres, başlık…"
              onChange={(e) => filter({ q: e.target.value })}
              className={input + " w-full pl-9"}
            />
          </label>
          {[
            ["bolge", "Tüm bölgeler", regions],
            [
              "yayin",
              "Yayın durumu",
              [
                ["true", "Yayında"],
                ["false", "Taslak"],
              ],
            ],
            [
              "indeks",
              "İndeksleme",
              [
                ["true", "Index"],
                ["false", "Noindex"],
              ],
            ],
            [
              "duplicate",
              "Tekrar kontrolü",
              [
                ["baslik", "Aynı başlık"],
                ["aciklama", "Aynı açıklama"],
              ],
            ],
          ].map(([k, label, values]) => (
            <select
              className={input}
              key={k}
              aria-label={label}
              value={filters[k]}
              onChange={(e) => filter({ [k]: e.target.value })}
            >
              <option value="">{label}</option>
              {values.map(([v, title]) => (
                <option key={v} value={v}>
                  {title}
                </option>
              ))}
            </select>
          ))}
          <button className={action} onClick={() => filter(blank)}>
            Sıfırla
          </button>
        </fieldset>
        {progress && (
          <div
            aria-live="polite"
            className="m-4 space-y-3 rounded-xl bg-slate-50 p-4 text-sm text-slate-700"
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <strong>
                {operations[progress.mode]} ·{" "}
                {progress.total - progress.pending}/{progress.total}
              </strong>
              {busy ? (
                <button
                  className={action}
                  onClick={() => {
                    stop.current = true;
                  }}
                >
                  Bu villadan sonra durdur
                </button>
              ) : (
                <button className={action} onClick={() => setProgress(null)}>
                  Kapat
                </button>
              )}
            </div>
            <progress
              className="block h-2 w-full accent-blue-600"
              max={progress.total}
              value={progress.total - progress.pending}
            />
            <p>
              Başarılı {progress.ok} · Atlandı {progress.skip} · Hatalı{" "}
              {progress.failed.length} · Bekleyen {progress.pending}
            </p>
            {busy && <p>Bu sayfayı açık tutun. Tamamlanan kayıtlar korunur.</p>}
            {progress.failed.length > 0 && (
              <details>
                <summary className="cursor-pointer text-rose-700">
                  Hataları göster
                </summary>
                {progress.failed.map((x) => (
                  <p key={x.id} className="mt-2">
                    {x.ad} · {x.message}
                  </p>
                ))}
                <button
                  className={action + " mt-3"}
                  disabled={locked || !!error}
                  onClick={() =>
                    run(
                      rows.filter((r) =>
                        progress.failed.some((f) => f.id === r.id),
                      ),
                      progress.mode,
                    )
                  }
                >
                  Hatalıları tekrar dene
                </button>
              </details>
            )}
          </div>
        )}
        <fieldset
          disabled={locked}
          className="flex min-w-0 flex-wrap items-center gap-3 border-y border-slate-100 bg-slate-50/70 p-4 text-xs font-medium text-slate-700"
        >
          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              disabled={!items.length}
              className={check}
              checked={all}
              onChange={() =>
                setSelected(
                  all
                    ? selected.filter((id) => !items.some((r) => r.id === id))
                    : [...new Set([...selected, ...items.map((r) => r.id)])],
                )
              }
            />
            Sayfayı seç
          </label>
          <button
            className="text-blue-700 hover:underline"
            disabled={!visible.length}
            onClick={() => setSelected(visible.map((r) => r.id))}
          >
            Tüm sonuçları seç ({visible.length})
          </button>
          {selected.length > 0 && (
            <>
              <span className="rounded-lg bg-blue-100 px-2 py-1 text-blue-800">
                {selected.length} seçili
              </span>
              <button onClick={() => setSelected([])}>Temizle</button>
              <select
                className={input + " max-w-full sm:ml-auto"}
                aria-label="Toplu işlem"
                value={operation}
                onChange={(e) => setOperation(e.target.value)}
              >
                {Object.entries(operations).map(([v, k]) => (
                  <option key={v} value={v}>
                    {k}
                  </option>
                ))}
              </select>
              <button
                className={primary}
                disabled={!!error || picked.some((r) => !r.surum)}
                onClick={() => run(picked, operation)}
              >
                {["eksik", "yenile"].includes(operation) ? (
                  <Sparkles size={16} />
                ) : (
                  <ChevronRight size={16} />
                )}
                Uygula
              </button>
            </>
          )}
        </fieldset>
        {loading ? (
          <div className="grid place-items-center p-10">
            <Loader2
              aria-label="Yükleniyor"
              className="animate-spin text-blue-600"
            />
          </div>
        ) : !items.length ? (
          <p className="p-10 text-center text-sm text-slate-500">
            Eşleşen villa yok.
          </p>
        ) : (
          <>
            <div className="hidden grid-cols-[minmax(220px,1.2fr)_minmax(180px,1fr)_155px_112px] gap-3 border-b border-slate-100 px-4 py-3 text-xs font-semibold text-slate-500 xl:grid">
              <span>Villa</span>
              <span>Arama görünümü</span>
              <span>SEO durumu</span>
              <span className="text-right">İşlemler</span>
            </div>
            <fieldset disabled={busy}>
              <ul>
                {items.map((r) => (
                  <Row
                    item={r}
                    key={r.id}
                    url={covers[r.id]}
                    toggle={toggle}
                    selected={selected.includes(r.id)}
                  />
                ))}
              </ul>
            </fieldset>
          </>
        )}
        <Pagination
          page={activePage}
          pageSize={size}
          totalItems={visible.length}
          disabled={locked}
          onPageChange={setPage}
        />
      </section>
    </main>
  );
}
