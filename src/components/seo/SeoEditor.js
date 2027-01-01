"use client";

import Image from "next/image";

import { useEffect, useState } from "react";
import { useController, useFormContext, useWatch } from "react-hook-form";
import {
  Check,
  ChevronDown,
  Copy,
  Globe2,
  ImageIcon,
  Loader2,
  Monitor,
  RotateCcw,
  Smartphone,
  Sparkles,
} from "lucide-react";
import api from "@/app/lib/apiClient";
import HtmlContent from "@/components/common/HtmlContent";
import RichTextEditor from "@/components/ayarlar/richTextEditor";
import { buildEmlakPayload } from "@/utils/emlakFormMapper";

const labels = {
  baslik: "SEO başlığı",
  aciklama: "Meta açıklaması",
  h1: "Sayfa başlığı (H1)",
  odak: "Odak anahtar kelime",
  kelimeler: "Anahtar kelimeler",
  ozet: "Kısa özet",
  icerik: "SEO içeriği",
  ogBaslik: "Paylaşım başlığı",
  ogAciklama: "Paylaşım açıklaması",
};
const defaults = {
  ...Object.fromEntries(Object.keys(labels).map((k) => [k, ""])),
  slug: "",
  canonical: "",
  ogFotografId: null,
  twitterCard: "summary_large_image",
  indeks: true,
  takip: true,
  sitemap: true,
  gorselIndeks: true,
  buyukOnizleme: true,
};
const controls = {
  indeks: ["Arama sonuçlarında göster", "index", "noindex"],
  takip: ["Sayfadaki bağlantıları takip et", "follow", "nofollow"],
  sitemap: ["Site haritasına ekle", "Dahil", "Hariç"],
  gorselIndeks: ["Görselleri dizine ekle", "İzin ver", "noimageindex"],
  buyukOnizleme: ["Büyük görsel önizlemesine izin ver", "large", "standard"],
};
const button =
  "inline-flex min-h-9 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50";
const primary =
  "inline-flex min-h-10 items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50";
const input =
  "block w-full min-w-0 rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm font-normal text-slate-900 outline-none placeholder:text-slate-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-100";
const caption = "text-xs leading-5 text-slate-500";
const heading = "text-sm font-semibold text-slate-800";
function slugify(name = "") {
  return name
    .replace(/[İı]/g, "i")
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{Mn}/gu, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+/, "")
    .slice(0, 160)
    .replace(/-+$/, "");
}
function locationFor(name, s, context) {
  let host = "";
  const site =
    context?.brand?.webSitesi?.trim() ||
    process.env.NEXT_PUBLIC_CUSTOMER_SITE_URL;
  if (site)
    try {
      const url = new URL(
        /^https?:\/\//i.test(site) ? site : "https://" + site,
      );
      if (!url.username && !url.password) host = url.origin;
    } catch {}
  const slug = slugify(s.slug || name);
  return {
    host,
    slug,
    link: slug ? host + "/" + slug : "",
    brand: context?.brand?.isletmeAdi || "Müşteri sitesi",
  };
}
function useContextData(id, active) {
  const [data, set] = useState(null);
  useEffect(() => {
    if (!active) return;
    const c = new AbortController();
    api
      .get("/seo/baglam", { params: { emlakId: id || 0 }, signal: c.signal })
      .then((r) => set(r.data))
      .catch(() => {
        if (!c.signal.aborted) set({ failed: true });
      });
    return () => c.abort();
  }, [active, id]);
  return data;
}
function status(s, name) {
  if (
    [s.baslik, s.aciklama, s.h1, s.slug || slugify(name)].every((x) =>
      x?.trim(),
    )
  )
    return "tam";
  return Object.keys(labels).some((k) => s[k]?.trim()) ||
    s.ogFotografId ||
    s.canonical
    ? "eksik"
    : "yok";
}
export function SeoBadge({ value }) {
  const style = {
    tam: "bg-emerald-50 text-emerald-700",
    eksik: "bg-amber-50 text-amber-800",
    yok: "bg-slate-100 text-slate-600",
  };
  return (
    <span
      className={
        "inline-flex whitespace-nowrap rounded-lg px-2 py-1 text-xs font-semibold " +
        style[value]
      }
    >
      {{ tam: "Tamamlandı", eksik: "Eksik", yok: "Oluşturulmadı" }[value]}
    </span>
  );
}
function Field({
  data,
  change,
  id,
  title = labels[id],
  placeholder,
  limit = 200,
  lines = 0,
  hint,
  goal,
}) {
  const Tag = lines ? "textarea" : "input";
  const val = data[id] || "";
  return (
    <label className="block min-w-0 space-y-2">
      <span className="flex flex-wrap items-center justify-between gap-2">
        <span className={heading}>{title}</span>
        <span className={caption}>
          {val.length} / {limit}
          {goal ? " · Öneri " + goal : ""}
        </span>
      </span>
      <Tag
        aria-label={title}
        className={input}
        value={val}
        maxLength={limit}
        onBlur={
          id === "slug"
            ? () => {
                if (slugify(val)) change({ slug: slugify(val) });
              }
            : undefined
        }
        rows={lines || undefined}
        placeholder={placeholder}
        onChange={(e) => change({ [id]: e.target.value })}
      />
      {hint && <span className={"block " + caption}>{hint}</span>}
    </label>
  );
}
function SearchPreview({ data: s, loc, name }) {
  const [mobile, set] = useState(false);
  return (
    <div className="min-w-0 space-y-3 rounded-2xl border border-slate-200 bg-slate-50/70 p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h4 className={heading}>Arama önizlemesi</h4>
        <div className="flex gap-1">
          {[
            [false, Monitor, "Masaüstü"],
            [true, Smartphone, "Mobil"],
          ].map(([mode, Icon, label]) => (
            <button
              key={label}
              type="button"
              aria-label={label}
              title={label}
              aria-pressed={mobile === mode}
              onClick={() => set(mode)}
              className={
                "rounded-lg p-2 " +
                (mode === mobile
                  ? "bg-blue-100 text-blue-700"
                  : "text-slate-500")
              }
            >
              <Icon size={16} />
            </button>
          ))}
        </div>
      </div>
      <div
        className={
          "mx-auto rounded-xl border border-slate-200 bg-white p-4 [overflow-wrap:anywhere] " +
          (mobile ? "max-w-[340px]" : "max-w-[660px]")
        }
      >
        <div className="mb-2 flex items-center gap-2">
          <Globe2 className="shrink-0 text-slate-400" size={22} />
          <div className="min-w-0">
            <p className="truncate text-sm text-slate-800">{loc.brand}</p>
            <p className="truncate text-xs text-slate-500">
              {loc.link || "/villa-adi"}
            </p>
          </div>
        </div>
        <p className="line-clamp-2 text-xl leading-6 text-[#1a0dab]">
          {s.baslik || s.h1 || name || "Villa adı"}
        </p>
        <p
          className={
            "mt-1 text-sm leading-5 text-slate-600 " +
            (mobile ? "line-clamp-3" : "line-clamp-2")
          }
        >
          {s.aciklama ||
            s.ozet ||
            "Meta açıklamasını yazdığınızda burada görebilirsiniz."}
        </p>
      </div>
      <p className={caption}>
        {s.indeks
          ? "Google farklı bir başlık ve açıklama gösterebilir."
          : "Bu villa için noindex seçili."}
      </p>
    </div>
  );
}
function Social({ s, loc, context, name, change }) {
  const photos = context?.fotograflar || [];
  const chosen = photos.find((p) => p.id === s.ogFotografId) || photos[0];
  return (
    <div className="grid min-w-0 items-start gap-5 xl:grid-cols-2">
      <div className="min-w-0 space-y-4">
        {change && (
          <>
            <Field
              id="ogBaslik"
              data={s}
              change={change}
              placeholder={s.baslik || name}
            />
            <Field
              id="ogAciklama"
              data={s}
              change={change}
              limit={500}
              lines={3}
              placeholder={s.aciklama}
              hint="Boş alanlarda SEO başlığı ve meta açıklaması kullanılır."
            />
            <label className={heading}>
              X (Twitter) kartı
              <select
                value={s.twitterCard}
                className={input + " mt-2"}
                onChange={(e) => change({ twitterCard: e.target.value })}
              >
                <option value="summary_large_image">Büyük görselli özet</option>
                <option value="summary">Küçük görselli özet</option>
              </select>
            </label>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className={heading}>Paylaşım görseli</p>
              <button
                type="button"
                className={button}
                aria-pressed={!s.ogFotografId}
                onClick={() => change({ ogFotografId: null })}
              >
                {!s.ogFotografId && <Check size={14} />}Kapağı kullan
              </button>
            </div>
            <div className="grid grid-cols-3 gap-2 sm:grid-cols-5">
              {photos.map((p, i) => (
                <button
                  key={p.id}
                  type="button"
                  aria-label={"Fotoğraf " + (i + 1)}
                  aria-pressed={s.ogFotografId === p.id}
                  className={
                    "aspect-[4/3] overflow-hidden rounded-xl " +
                    (p.id === s.ogFotografId
                      ? "ring-2 ring-blue-600 ring-offset-2"
                      : "")
                  }
                  onClick={() => change({ ogFotografId: p.id })}
                >
                  {p.thumb ? (
                    <Image
                      unoptimized
                      width={200}
                      height={150}
                      loading="lazy"
                      className="h-full w-full object-cover"
                      src={p.thumb}
                      alt=""
                    />
                  ) : (
                    <ImageIcon />
                  )}
                </button>
              ))}
            </div>
            {!photos.length && (
              <p className={caption}>
                Fotoğraf yüklendiğinde ilk olarak villa kapağı kullanılır.
              </p>
            )}
          </>
        )}
        {!change && (
          <p className={caption}>
            X kartı · {s.twitterCard === "summary" ? "Küçük" : "Büyük"} görselli
            özet
            <br />
            Görsel · {s.ogFotografId ? "Seçilen fotoğraf" : "Villa kapağı"}
          </p>
        )}
      </div>
      <div className="min-w-0 rounded-2xl bg-emerald-50 p-4">
        <h4 className={heading}>WhatsApp önizlemesi</h4>
        <div className="mt-3 overflow-hidden rounded-xl bg-white shadow-sm [overflow-wrap:anywhere]">
          {chosen?.url ? (
            <Image
              unoptimized
              width={764}
              height={400}
              alt="Paylaşım görseli"
              src={chosen.url}
              className="aspect-[1.91] w-full object-cover"
            />
          ) : (
            <div className="grid aspect-[3] place-items-center bg-slate-100 text-slate-400">
              <ImageIcon />
            </div>
          )}
          <div className="space-y-1 p-4">
            <p className="text-sm font-bold text-slate-900">
              {s.ogBaslik || s.baslik || name || "Villa adı"}
            </p>
            <p className="line-clamp-3 text-sm text-slate-600">
              {s.ogAciklama || s.aciklama || s.ozet || "Açıklama"}
            </p>
            <p className={caption}>{loc.link}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
function Advanced({ s, loc, change }) {
  return (
    <div className="space-y-4">
      <Field
        data={s}
        change={change}
        id="canonical"
        title="Tercih edilen adres (canonical)"
        limit={1024}
        placeholder={loc.link || "/villa-adi"}
        hint="Boş bırakırsanız sayfanın adresi kullanılır. Özel adres için / ile başlayan bir yol veya tam HTTPS bağlantısı girin."
      />
      {Object.entries(controls).map(([key, [label, yes, no]]) => (
        <label
          key={key}
          className="flex items-center justify-between gap-3 border-t border-slate-100 pt-4 text-sm text-slate-700"
        >
          <span>
            {label}{" "}
            <span className="ml-2 rounded bg-slate-100 px-2 py-1 font-mono text-xs">
              {s[key] ? yes : no}
            </span>
          </span>
          <input
            type="checkbox"
            className="size-5 shrink-0 accent-blue-600"
            checked={s[key]}
            disabled={key === "sitemap" && !s.indeks}
            onChange={(e) =>
              change({
                [key]: e.target.checked,
                ...(key === "indeks" && !e.target.checked
                  ? { sitemap: false }
                  : {}),
              })
            }
          />
        </label>
      ))}
      <p className={caption}>
        Bu tercihler sayfayı yayına almaz. Noindex seçildiğinde site haritası da
        kapanır.
      </p>
    </div>
  );
}
function TextList({ data, keys = Object.keys(labels) }) {
  return (
    <dl className="grid min-w-0 gap-4 sm:grid-cols-2">
      {keys.map((k) => (
        <div
          key={k}
          className={
            "min-w-0 space-y-1 [overflow-wrap:anywhere] " +
            (k === "icerik" ? "sm:col-span-2" : "")
          }
        >
          <dt className={caption}>{labels[k]}</dt>
          <dd className="text-sm leading-6 text-slate-800">
            {k === "icerik" ? <HtmlContent html={data[k]} /> : data[k] || "—"}
          </dd>
        </div>
      ))}
    </dl>
  );
}
function Assistant({ s, change }) {
  const { getValues } = useFormContext();
  const [mode, setMode] = useState("eksik");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [draft, setDraft] = useState(null);
  const [undo, setUndo] = useState(null);
  const keys = Object.keys(labels).filter(
    (k) => mode === "yenile" || !s[k]?.trim() || s[k] === "<p></p>",
  );
  async function suggest() {
    const v = getValues();
    if (!v.emlakAdi?.trim() || !Number(v.bolgeId))
      return setError("Önce emlak adı ve bölge girin.");
    setBusy(true);
    setError("");
    try {
      const payload = buildEmlakPayload(v);
      const { data } = await api.post(
        "/seo/oneri",
        {
          emlakAdi: v.emlakAdi,
          bolgeId: payload.bolgeId,
          kapasite: payload.kapasite,
          yatakOdasiSayisi: Number(v.yatakOdasiSayisi),
          banyoSayisi: Number(v.banyoSayisi),
          aciklama: v.aciklama,
          genelBilgiler: v.genelBilgiler,
          ozellikIds: v.ozellikIds,
          havuzBilgileri: payload.havuzBilgileri,
          odak: s.odak,
          kelimeler: s.kelimeler,
        },
        { timeout: 125000 },
      );
      setDraft(data);
    } catch (e) {
      setError(
        e.response?.data?.message ||
          "Öneri alınamadı. Emlak bilgilerini ve AI ayarlarını kontrol edin.",
      );
    } finally {
      setBusy(false);
    }
  }
  function apply() {
    setUndo(Object.fromEntries(keys.map((k) => [k, s[k]])));
    change(Object.fromEntries(keys.map((k) => [k, draft[k]])));
    setDraft(null);
  }
  return (
    <div className="space-y-3 rounded-2xl border border-blue-100 bg-blue-50/60 p-4">
      <div className="flex flex-wrap items-center gap-3">
        <div className="min-w-0 flex-1 basis-56">
          <div className="flex items-center gap-2 text-sm font-bold text-blue-900">
            <Sparkles size={16} />
            Villa SEO asistanı
          </div>
          <p className={caption}>
            İlan metni ve villa özellikleri OpenAI’a gönderilir. Her üretim AI
            bütçesine yansır.
          </p>
        </div>
        <select
          aria-label="Üretim biçimi"
          disabled={busy || !!draft}
          className={input + " sm:max-w-52"}
          value={mode}
          onChange={(e) => setMode(e.target.value)}
        >
          <option value="eksik">Eksikleri tamamla</option>
          <option value="yenile">Metinleri yeniden yaz</option>
        </select>
        {!draft && (
          <button
            type="button"
            className={primary}
            disabled={busy || !keys.length}
            onClick={suggest}
          >
            {busy && <Loader2 className="animate-spin" size={16} />}
            {busy
              ? "Hazırlanıyor…"
              : !keys.length
                ? "Eksik metin yok"
                : "AI ile öner"}
          </button>
        )}
      </div>
      {error && (
        <p role="alert" className="text-sm text-red-700">
          {error}
        </p>
      )}
      {draft && (
        <div className="space-y-4 rounded-xl bg-white p-4">
          <p className={heading}>Önerilen metinler · {keys.length} alan</p>
          <TextList data={draft} keys={keys} />
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              className={primary}
              disabled={!keys.length}
              onClick={apply}
            >
              Forma uygula
            </button>
            <button
              type="button"
              className={button}
              onClick={() => setDraft(null)}
            >
              Vazgeç
            </button>
          </div>
        </div>
      )}
      {undo && !draft && (
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            className={button}
            onClick={() => {
              change(undo);
              setUndo(null);
            }}
          >
            <RotateCcw size={14} />
            Önceki metinlere dön
          </button>
          <span className={caption}>
            Değişiklikler emlağı kaydettiğinizde uygulanır.
          </span>
        </div>
      )}
    </div>
  );
}
export function SeoEditor({ emlakId }) {
  const { field } = useController({ name: "seo" });
  const name = useWatch({ name: "emlakAdi" }) || "";
  const [open, setOpen] = useState(false);
  const [tab, setTab] = useState("Genel SEO");
  const context = useContextData(emlakId, open);
  const {
    formState: { defaultValues },
  } = useFormContext();
  const saved = defaultValues?.seo?.slug;
  const s = { ...defaults, ...field.value };
  const loc = locationFor(name, { ...s, slug: s.slug || saved }, context);
  const change = (patch) => field.onChange({ ...s, ...patch });
  useEffect(() => {
    if (window.location.hash !== "#seo") return;
    let scroll;
    const t = requestAnimationFrame(() => {
      setOpen(true);
      scroll = requestAnimationFrame(() =>
        document.getElementById("seo")?.scrollIntoView({ block: "start" }),
      );
    });
    return () => {
      cancelAnimationFrame(t);
      cancelAnimationFrame(scroll);
    };
  }, []);
  return (
    <section
      id="seo"
      className="min-w-0 scroll-mt-40 rounded-2xl border border-slate-200 bg-white shadow-sm"
    >
      <button
        type="button"
        aria-expanded={open}
        aria-controls="seo-fields"
        className="flex w-full flex-wrap items-center gap-3 p-5 text-left sm:px-6"
        onClick={() => setOpen((v) => !v)}
      >
        <span className="grid size-11 place-items-center rounded-xl bg-blue-50 text-blue-600">
          <Globe2 size={21} />
        </span>
        <span className="flex-1 basis-44">
          <span className="block text-base font-bold text-slate-900">
            SEO ve Arama Görünümü
          </span>
          <span className={caption}>
            Villa adresi, arama sonuçları ve sosyal paylaşım
          </span>
        </span>
        <SeoBadge value={status(s, name)} />
        <ChevronDown size={18} className={open ? "rotate-180" : ""} />
      </button>
      <div
        hidden={!open}
        id="seo-fields"
        className="space-y-5 border-t border-slate-100 p-4 sm:p-6"
      >
        <div className="flex flex-wrap gap-1 rounded-xl bg-slate-100 p-1">
          {["Genel SEO", "Sosyal Medya", "Gelişmiş"].map((t) => (
            <button
              type="button"
              key={t}
              className={
                "flex-1 whitespace-nowrap rounded-lg px-3 py-2 text-sm font-semibold " +
                (t === tab
                  ? "bg-white text-blue-700 shadow-sm"
                  : "text-slate-600")
              }
              aria-pressed={t === tab}
              onClick={() => setTab(t)}
            >
              {t}
            </button>
          ))}
        </div>
        {context?.failed && (
          <p className="text-sm text-amber-700">
            Site bilgileri ve fotoğraflar yüklenemedi.
          </p>
        )}
        <div hidden={tab !== "Genel SEO"} className="space-y-5">
          <Assistant s={s} change={change} />
          <div className="grid min-w-0 items-start gap-5 xl:grid-cols-2">
            <div className="min-w-0 space-y-4">
              <Field
                data={s}
                change={change}
                id="slug"
                title="Villa adresi (slug)"
                placeholder={saved || slugify(name) || "villa-adi"}
                limit={160}
                hint={
                  emlakId
                    ? "Adres değişirse eski adres bu villaya ayrılır. Boş bırakırsanız kayıtlı adres korunur."
                    : "Boş bırakırsanız addan üretilir. Çakışırsa bölge veya sıra numarası eklenir."
                }
              />
              <Field
                data={s}
                change={change}
                id="baslik"
                goal="50–60"
                placeholder={name}
              />
              <Field
                data={s}
                change={change}
                id="aciklama"
                goal="140–160"
                limit={500}
                lines={4}
              />
            </div>
            <SearchPreview data={s} loc={loc} name={name} />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field data={s} change={change} id="h1" placeholder={name} />
            <Field
              data={s}
              change={change}
              id="odak"
              limit={100}
              placeholder="Kalkan kiralık villa"
            />
          </div>
          <Field
            data={s}
            change={change}
            id="kelimeler"
            limit={1200}
            hint="İçerik planlaması için virgülle ayırın."
          />
          {s.kelimeler && (
            <div className="flex flex-wrap gap-2">
              {s.kelimeler
                .split(",")
                .map((word) => word.trim())
                .map(
                  (word, i, words) =>
                    word && (
                      <button
                        type="button"
                        aria-label={word + " ifadesini kaldır"}
                        key={i}
                        onClick={() =>
                          change({
                            kelimeler: words
                              .filter((w, j) => w && j !== i)
                              .join(", "),
                          })
                        }
                        className="max-w-full break-all rounded-lg bg-blue-50 px-2.5 py-1 text-xs text-blue-800 hover:bg-blue-100"
                      >
                        {word} ×
                      </button>
                    ),
                )}
            </div>
          )}
          <Field data={s} change={change} id="ozet" limit={700} lines={3} />
          <div className="min-w-0 space-y-2">
            <h4 className={heading}>SEO içeriği</h4>
            {open && (
              <RichTextEditor
                value={s.icerik}
                onChange={(icerik) => change({ icerik })}
              />
            )}
          </div>
        </div>
        {tab === "Sosyal Medya" && (
          <Social
            s={s}
            change={change}
            loc={loc}
            context={context}
            name={name}
          />
        )}
        {tab === "Gelişmiş" && <Advanced s={s} change={change} loc={loc} />}
      </div>
    </section>
  );
}
export function SeoDetail({ villa }) {
  const context = useContextData(villa.id, true);
  const [note, setNote] = useState("");
  const s = { ...defaults, ...villa.seo };
  const name = villa.emlakAdı || villa.emlakAdi;
  const loc = locationFor(name, s, context);
  async function copy() {
    try {
      await navigator.clipboard.writeText(loc.link);
      setNote("Kopyalandı");
    } catch {
      setNote("Adresi elle kopyalayın.");
    }
  }
  return (
    <div className="min-w-0 space-y-5 [overflow-wrap:anywhere]" id="seo">
      <div className="flex flex-wrap items-center gap-3">
        <SeoBadge value={status(s, name)} />
        <span className={heading}>
          {s.slug ? loc.link : "Adres hazırlanıyor"}
        </span>
        {s.slug && (
          <button className={button} onClick={copy} type="button">
            <Copy size={15} />
            {loc.host ? "Adresi kopyala" : "Yolu kopyala"}
          </button>
        )}
        <span role="status" className={caption}>
          {note}
        </span>
      </div>
      <SearchPreview data={s} name={name} loc={loc} />
      <TextList data={s} />
      <Social s={s} context={context} name={name} loc={loc} />
      <div className="space-y-3 border-t border-slate-100 pt-5">
        <h4 className={heading}>Canonical · {s.canonical || loc.link}</h4>
        {Object.entries(controls).map(([k, [label, yes, no]]) => (
          <p
            className="flex justify-between gap-4 text-sm text-slate-600"
            key={k}
          >
            {label}
            <strong>{s[k] ? yes : no}</strong>
          </p>
        ))}
      </div>
    </div>
  );
}

export {
  defaults,
  labels,
  Advanced,
  SearchPreview,
  locationFor,
  Field,
  TextList,
  slugify,
  status,
};
