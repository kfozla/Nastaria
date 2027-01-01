"use client";
import Image from "next/image";
import { useState, useEffect, createContext, useContext } from "react";
import {
  ChevronUp,
  ChevronDown,
  ImagePlus,
  Trash2,
  GripVertical,
  Check,
  Search,
} from "lucide-react";
import api from "@/app/lib/apiClient";
import { label, input, button, note } from "@/components/tanim/common";

export const Catalog = createContext(null);
export const titles = {
  kategori: "Villa Kategorileri",
  bolge: "Bölgeler",
  liste: "Özel Listeleme Sayfaları",
  ayar: "Genel Ayarlar",
  anasayfa: "Ana Sayfa",
  menu: "Menüler",
  sayfa: "Sayfalar",
  blog: "Blog",
  sss: "Sıkça Sorulan Sorular",
  yorum: "Yorumlar",
  talep: "İletişim Talepleri",
  seo: "Site SEO ve Yönlendirmeler",
};
export const types = {
  kategori: "Kategori",
  bolge: "Bölge",
  liste: "Özel liste",
  sayfa: "Sayfa",
  blog: "Blog yazısı",
  yorum: "Yorum",
  talep: "Talep",
};
export const durumlar = {
  yeni: "Yeni",
  goruldu: "Görüldü",
  aranacak: "Aranacak",
  kapandi: "Kapandı",
};
export const card =
  "min-w-0 space-y-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6";
export const grid = "grid min-w-0 gap-4 sm:grid-cols-2";
export const muted =
  "rounded-xl border border-slate-200 bg-slate-50/75 p-4 space-y-3 min-w-0";
export const title = "font-semibold text-slate-900 text-sm";
export const find = (s, q) =>
  (s || "").toLocaleLowerCase("tr").includes(q.trim().toLocaleLowerCase("tr"));
export function error(e) {
  const d = e?.response?.data;
  return (
    d?.message ||
    Object.values(d?.errors || {})
      .flat()
      .join(" ") ||
    (typeof d === "string" && d.length < 200
      ? d
      : "İşlem tamamlanamadı. Bağlantıyı kontrol edin.")
  );
}
export function Btn({ children, className = "", ...rest }) {
  return (
    <button type="button" className={button + " " + className} {...rest}>
      {children}
    </button>
  );
}
export function Tag({ children, ok }) {
  return (
    <span
      className={
        "inline-flex rounded-lg px-2.5 py-1 text-xs font-semibold " +
        (ok ? "bg-emerald-50 text-emerald-700" : "bg-slate-100 text-slate-600")
      }
    >
      {children}
    </span>
  );
}
export function Notice({ children, bad }) {
  return children ? (
    <div
      role={bad ? "alert" : "status"}
      className={
        "break-words rounded-xl p-3 text-sm " +
        (bad ? "bg-rose-50 text-rose-800" : "bg-teal-50 text-teal-800")
      }
    >
      {children}
    </div>
  ) : null;
}
export function Tabs({ data, value, set }) {
  return (
    <div className="flex flex-wrap gap-1 rounded-xl bg-slate-100 p-1">
      {Object.entries(data).map(([k, t]) => (
        <button
          key={k}
          type="button"
          onClick={() => set(k)}
          aria-pressed={k === value}
          className={
            "rounded-lg px-3 py-2 text-sm font-semibold " +
            (value === k
              ? "bg-white text-blue-700 shadow-sm"
              : "text-slate-600 hover:bg-white/60")
          }
        >
          {t}
        </button>
      ))}
    </div>
  );
}
export function Field({
  f,
  set,
  k,
  t,
  options,
  num = false,
  lines,
  type = "text",
  ...rest
}) {
  let Tag = options ? "select" : lines ? "textarea" : "input";
  return (
    <label className={label}>
      <span>{t}</span>
      <Tag
        className={input}
        rows={lines}
        type={Tag === "input" ? (num ? "number" : type) : undefined}
        value={f[k] ?? ""}
        onChange={(e) => {
          let val = e.target.value;
          set({ [k]: num ? (val === "" ? null : Number(val)) : val });
        }}
        {...rest}
      >
        {options &&
          Object.entries(options).map(([id, text]) => (
            <option key={id} value={id}>
              {text}
            </option>
          ))}
      </Tag>
    </label>
  );
}
export function Toggle({ children, checked, onChange }) {
  return (
    <label className="flex cursor-pointer items-center gap-2.5 text-sm font-medium text-slate-700">
      <input
        type="checkbox"
        className="size-4 shrink-0 accent-blue-600"
        checked={!!checked}
        onChange={(e) => onChange(e.target.checked)}
      />
      {children}
    </label>
  );
}
export function Choice({ items, selected, onChange, t, order = false }) {
  const [q, search] = useState("");
  const list = items.filter((x) => find(x.ad, q));
  const options = new Map(items.map((x) => [x.id, x.ad]));
  return (
    <div className="min-w-0 space-y-2">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h4 className={title}>
          {t} · {selected.length}
        </h4>
        {selected.length > 0 && (
          <button
            type="button"
            className="text-xs font-semibold text-blue-700"
            onClick={() => onChange([])}
          >
            Temizle
          </button>
        )}
      </div>
      {items.length > 6 && (
        <label className="relative block">
          <Search className="absolute left-3 top-3 text-slate-400" size={16} />
          <input
            aria-label={t + " ara"}
            className={input + " pl-10"}
            placeholder="Ara…"
            value={q}
            onChange={(e) => search(e.target.value)}
          />
        </label>
      )}
      <div className="flex max-h-52 flex-wrap gap-1.5 overflow-auto p-0.5">
        {list.slice(0, 100).map((x) => {
          let yes = selected.includes(x.id);
          return (
            <button
              type="button"
              key={x.id}
              aria-pressed={yes}
              onClick={() =>
                onChange(
                  yes
                    ? selected.filter((i) => i !== x.id)
                    : [...selected, x.id],
                )
              }
              className={
                "inline-flex items-center gap-1 rounded-lg border px-2.5 py-2 text-xs font-semibold " +
                (yes
                  ? "bg-blue-50 text-blue-800 border-blue-300"
                  : "bg-white text-slate-600 border-slate-200")
              }
            >
              {yes && <Check size={13} />}
              {x.ad}
            </button>
          );
        })}
        {!list.length && <span className={note}>Eşleşen kayıt yok.</span>}
        {list.length > 100 && (
          <span className={note}>
            İlk 100 kayıt gösteriliyor. Arayarak daraltın.
          </span>
        )}
      </div>
      {(order || selected.some((id) => !options.has(id))) &&
        selected.map((id, i) => (
          <div key={id} className="flex items-center gap-2 text-sm">
            <span className="flex-1">
              {i + 1}. {options.get(id) ?? "Kaldırılmış kayıt #" + id}
            </span>
            <Order list={selected} i={i} set={onChange} />
          </div>
        ))}
    </div>
  );
}
export function Order({ list, i, set }) {
  return (
    <div className="flex items-center gap-1">
      {[-1, 1].map((d) => (
        <Btn
          key={d}
          title={d === 1 ? "Aşağı taşı" : "Yukarı taşı"}
          disabled={!list[i + d]}
          onClick={() => set(move(list, i, i + d))}
        >
          {d === 1 ? <ChevronDown size={15} /> : <ChevronUp size={15} />}
        </Btn>
      ))}
      <Btn title="Kaldır" onClick={() => set(list.filter((_, j) => j !== i))}>
        <Trash2 size={15} />
      </Btn>
    </div>
  );
}
export function move(list, i, j) {
  const a = [...list];
  a.splice(j, 0, ...a.splice(i, 1));
  return a;
}
export function Grip({ i, list, set, children }) {
  return (
    <div
      className="flex flex-wrap items-center gap-2"
      onDragOver={(e) => e.preventDefault()}
      onDrop={(e) => {
        e.preventDefault();
        const s = e.dataTransfer.getData("application/x-web-row");
        if (s && list[Number(s)]) set(move(list, Number(s), i));
      }}
    >
      <span
        draggable
        className="cursor-grab text-slate-400"
        onDragStart={(e) =>
          e.dataTransfer.setData("application/x-web-row", String(i))
        }
      >
        <GripVertical size={18} />
      </span>
      {children}
      <Order i={i} list={list} set={set} />
    </div>
  );
}
export function useLinks(keys, villas = false) {
  const sig = JSON.stringify([...new Set(keys.filter(Boolean))]);
  const [links, put] = useState({});
  useEffect(() => {
    let dead = false;
    async function load() {
      let ids = JSON.parse(sig),
        all = {};
      while (ids.length && !dead) {
        const r = await api.post(
          villas ? "/seo/kapaklar" : "/web/gorseller",
          ids.splice(0, 100),
        );
        Object.assign(all, r.data);
      }
      if (!dead) put(all);
    }
    const refresh = () => load().catch(() => {});
    refresh();
    let timer = setInterval(refresh, 540000);
    return () => {
      dead = true;
      clearInterval(timer);
    };
  }, [sig, villas]);
  return links;
}
export function Photo({ url, alt = "", big = false }) {
  return (
    <div
      className={
        "grid shrink-0 place-items-center overflow-hidden rounded-xl bg-slate-100 text-slate-400 " +
        (big ? "aspect-[2/1] w-full" : "size-12")
      }
    >
      {url ? (
        <Image
          width={big ? 500 : 48}
          height={big ? 250 : 48}
          unoptimized
          alt={alt}
          className="size-full object-cover"
          src={url}
        />
      ) : (
        <ImagePlus size={19} />
      )}
    </div>
  );
}
export function Upload({
  value = "",
  onChange,
  t = "Kapak görseli",
  multi = false,
}) {
  const [busy, wait] = useState(false),
    [err, msg] = useState("");
  const { upload } = useContext(Catalog);
  const list = multi ? value : value ? [value] : [],
    links = useLinks(list);
  async function send(e) {
    let files = [...e.target.files];
    e.target.value = "";
    if (!files.length) return;
    if (multi && list.length + files.length > 40)
      return msg("En fazla 40 görsel ekleyin.");
    wait(true);
    upload(1);
    msg("");
    let next = [];
    try {
      for (let file of files) {
        if (file.size > 10485760) {
          msg("Görsel en fazla 10 MB olmalı.");
          break;
        }
        let form = new FormData();
        form.append("file", file);
        let res = await api.post("/web/yukle", form, {
          timeout: 90000,
          headers: { "Content-Type": "multipart/form-data" },
        });
        next.push(res.data.key);
      }
    } catch (e) {
      msg(error(e));
    } finally {
      if (next.length) onChange(multi ? [...list, ...next] : next[0]);
      wait(false);
      upload(-1);
    }
  }
  return (
    <div className="space-y-2">
      <h4 className={title}>{t}</h4>
      <div className="flex flex-wrap items-center gap-3">
        {list.map((v, i) => (
          <div key={v} className="w-40 space-y-2">
            <Photo url={links[v]} big />
            {multi ? (
              <Order list={list} i={i} set={onChange} />
            ) : (
              <Btn onClick={() => onChange("")}>Kaldır</Btn>
            )}
          </div>
        ))}
        <label className={button + " cursor-pointer border-dashed"}>
          <ImagePlus size={17} />
          {busy ? "Yükleniyor…" : "Görsel seç"}
          <input
            type="file"
            disabled={busy}
            multiple={multi}
            className="sr-only"
            accept="image/jpeg,image/png,image/webp"
            onChange={send}
          />
        </label>
      </div>
      <p className={note}>JPG, PNG veya WebP · En fazla 10 MB</p>
      <Notice bad>{err}</Notice>
    </div>
  );
}
export const regionOptions = (
  rows,
  parent = null,
  prefix = "",
  seen = new Set(),
) =>
  rows
    .filter((x) => (x.parentBolgeId ?? null) === parent && !seen.has(x.id))
    .flatMap((x) => {
      seen.add(x.id);
      const ad = prefix + x.ad;
      return [{ ...x, ad }, ...regionOptions(rows, x.id, ad + " / ", seen)];
    });
