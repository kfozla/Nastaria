"use client";

import { useEffect, useState } from "react";
import { useController, useWatch } from "react-hook-form";
import {
  MapPinned,
  ClipboardList,
  ConciergeBell,
  Menu,
  Navigation,
} from "lucide-react";
import api from "@/app/lib/apiClient";
import FormSection from "@/components/emlak/form/formSection";
import {
  Icon,
  states,
  Badge,
  input,
  note,
  Retry,
  useDefinitions,
} from "./common";

const titles = { kural: "Ev Kuralları", hizmet: "Hizmetler" };
function PreferenceList({ kind, rows, values, change }) {
  const items = rows.filter((t) => t.aktif && t.tur === kind);
  const shown = change
    ? items
    : items.filter((t) => values.some((x) => x.tanimId === t.id));
  if (!shown.length) return <p className={note}>Gösterilecek kayıt yok.</p>;
  return (
    <div className="grid min-w-0 items-start gap-3 lg:grid-cols-2">
      {shown.map((t) => {
        const item = values.find((x) => x.tanimId === t.id);
        const status = item?.durum ?? t.durum;
        function patch(changes) {
          const next = values.filter((v) => v.tanimId !== t.id);
          if (changes)
            next.push({
              tanimId: t.id,
              durum: t.durum,
              aciklama: t.aciklama,
              ...item,
              ...changes,
            });
          change(next);
        }
        return (
          <div
            key={t.id}
            className={
              "min-w-0 rounded-xl border p-3 " +
              (item
                ? "border-slate-200 bg-white"
                : "border-slate-100 bg-slate-50")
            }
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label className="flex min-w-0 flex-1 basis-32 items-center gap-2 text-sm font-semibold text-slate-800">
                {change && (
                  <input
                    type="checkbox"
                    className="size-4 shrink-0 accent-blue-600"
                    aria-label={t.ad + " göster"}
                    checked={!!item}
                    onChange={(e) => patch(e.target.checked ? {} : null)}
                  />
                )}
                <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-blue-50 text-blue-600">
                  <Icon name={t.ikon} />
                </span>
                <span className="break-words">{t.ad}</span>
              </label>
              {change ? (
                <select
                  aria-label={t.ad + " durumu"}
                  disabled={!item}
                  value={status}
                  onChange={(e) => patch({ durum: e.target.value })}
                  className={input + " max-w-40 !py-2"}
                >
                  {Object.entries(states[kind]).map(([v, text]) => (
                    <option key={v} value={v}>
                      {text}
                    </option>
                  ))}
                </select>
              ) : (
                <Badge tur={kind} value={status} />
              )}
            </div>
            {item &&
              (change ? (
                <input
                  aria-label={t.ad + " açıklaması"}
                  className={input + " mt-2 !py-2"}
                  maxLength={400}
                  placeholder={
                    status === "kosullu"
                      ? "Koşulu belirtin"
                      : "Açıklama (isteğe bağlı)"
                  }
                  value={item.aciklama || ""}
                  onChange={(e) => patch({ aciklama: e.target.value })}
                />
              ) : (
                item.aciklama && (
                  <p className={note + " mt-2 break-words"}>{item.aciklama}</p>
                )
              ))}
          </div>
        );
      })}
    </div>
  );
}
export function VillaPreferences({ editing }) {
  const { data, failed, reload } = useDefinitions();
  const { field } = useController({ name: "tercihler" });
  const rows = data?.tanimlar || [];
  // Elle seçim yapılmadığında API de aynı varsayılanları kopyalar.
  const values =
    field.value ??
    (editing
      ? []
      : rows
          .filter((t) => t.aktif && t.goster && states[t.tur])
          .map((t) => ({
            tanimId: t.id,
            durum: t.durum,
            aciklama: t.aciklama,
          })));
  return (
    <>
      {failed && <Retry reload={reload} />}
      {Object.keys(titles).map((k) => (
        <FormSection
          id={"villa-" + k}
          key={k}
          title={titles[k]}
          icon={k === "kural" ? ClipboardList : ConciergeBell}
          description={
            k === "kural"
              ? "İlanda görünecek kuralları seçin ve durumlarını belirtin."
              : "Yalnızca bilgilendirme amaçlıdır. Fiyat ve temizlik ücretini etkilemez."
          }
        >
          {data ? (
            <PreferenceList
              kind={k}
              rows={rows}
              values={values}
              change={field.onChange}
            />
          ) : (
            <p className={note}>
              {failed
                ? "Mevcut seçimler korunur. Yeni kayıtta sunucu varsayılanları uygulanır."
                : "Yükleniyor…"}
            </p>
          )}
        </FormSection>
      ))}
    </>
  );
}
export function VillaPreferenceDetail({ villa }) {
  const { data, failed, reload } = useDefinitions();
  if (failed) return <Retry reload={reload} />;
  if (!data) return <p className={note}>Yükleniyor…</p>;
  return (
    <div className="space-y-6">
      {Object.keys(titles).map((k) => (
        <div key={k}>
          <h3 className="mb-3 font-bold text-slate-900">{titles[k]}</h3>
          <PreferenceList
            kind={k}
            rows={data.tanimlar}
            values={villa.tercihler || []}
          />
        </div>
      ))}
    </div>
  );
}
function distance(value) {
  return value < 1000
    ? Math.round(value) + " m"
    : (value / 1000).toLocaleString("tr-TR", { maximumFractionDigits: 2 }) +
        " km";
}
export function Distances({ lat, lng }) {
  const valid =
    [lat, lng].every(
      (x) => x != null && String(x).trim() !== "" && Number.isFinite(+x),
    ) &&
    Math.abs(+lat) <= 90 &&
    Math.abs(+lng) <= 180;
  const key = valid ? Number(lat) + "," + Number(lng) : "";
  const [result, set] = useState(null);
  useEffect(() => {
    if (!key) return;
    const c = new AbortController();
    const timeout = setTimeout(() => {
      const [a, b] = key.split(",");
      api
        .get("/emlak-tanim/mesafeler", {
          params: { lat: a, lng: b },
          signal: c.signal,
        })
        .then((r) => {
          if (!c.signal.aborted)
            set({ key, rows: Array.isArray(r.data) ? r.data : [] });
        })
        .catch(() => {
          if (!c.signal.aborted) set({ key, error: true });
        });
    }, 350);
    return () => {
      clearTimeout(timeout);
      c.abort();
    };
  }, [key]);
  return (
    <div className="mt-5 space-y-3 border-t border-slate-100 pt-5">
      <h3 className="flex items-center gap-2 text-sm font-bold text-slate-900">
        <MapPinned size={17} className="text-blue-600" />
        Kuş uçuşu mesafeler
      </h3>
      {!valid ? (
        <p className={note}>Mesafeler için geçerli enlem ve boylam girin.</p>
      ) : result?.key !== key ? (
        <p className={note}>Mesafeler hesaplanıyor…</p>
      ) : result.error ? (
        <p className={note}>Mesafeler alınamadı.</p>
      ) : !result.rows.length ? (
        <p className={note}>Emlak Tanımları üzerinden aktif yer ekleyin.</p>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {result.rows.map((y) => (
            <div
              key={y.id}
              className="flex items-center gap-3 rounded-xl bg-slate-50 p-3"
            >
              <span className="text-blue-600">
                <Icon name={y.ikon} />
              </span>
              <div className="min-w-0 flex-1">
                <p className={note}>{y.tur}</p>
                <p className="break-words text-sm font-semibold text-slate-800">
                  {y.ad}
                </p>
              </div>
              <span className="text-sm font-bold text-slate-900">
                {distance(y.metre)}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
export function FormDistances() {
  const [lat, lng] = useWatch({ name: ["latitude", "longitude"] });
  return <Distances lat={lat} lng={lng} />;
}
const links = [
  ["temel", "Temel bilgiler"],
  ["kapasite", "Kapasite"],
  ["aciklama", "Açıklamalar"],
  ["konaklama", "Konaklama"],
  ["ozellik", "Özellikler"],
  ["havuz", "Havuz"],
  ["konum", "Konum ve mesafe"],
  ["kural", "Ev kuralları"],
  ["hizmet", "Hizmetler"],
  ["kategoriler", "Kategoriler"],
  ["seo", "SEO"],
];
export function SectionNav() {
  const [active, set] = useState("temel");
  useEffect(() => {
    const update = () => {
      const current = links.filter(([key]) => {
        const el = document.getElementById(
          key === "seo" ? key : "villa-" + key,
        );
        return el && el.getBoundingClientRect().top <= 195;
      });
      set(current.at(-1)?.[0] || "temel");
    };
    const t = requestAnimationFrame(update);
    window.addEventListener("scroll", update, { passive: true });
    return () => {
      window.removeEventListener("scroll", update);
      cancelAnimationFrame(t);
    };
  }, []);
  function go(key) {
    const node = document.getElementById(key === "seo" ? key : "villa-" + key);
    if (key === "seo")
      node?.querySelector("button[aria-expanded=false]")?.click();
    requestAnimationFrame(() => node?.scrollIntoView({ block: "start" }));
  }
  return (
    <nav
      aria-label="Form bölümleri"
      className="sticky top-[70px] z-10 min-w-0 rounded-2xl border border-slate-200 bg-white p-2 shadow-sm 2xl:order-last 2xl:top-24 2xl:p-3"
    >
      <label className="flex items-center gap-3 px-2 text-sm font-semibold text-slate-700 2xl:hidden">
        <Menu size={18} />
        <span>Bölüm</span>
        <select
          aria-label="Bölüme git"
          value=""
          onChange={(e) => go(e.target.value)}
          className="min-w-0 flex-1 rounded-lg bg-slate-50 p-2 text-sm text-blue-700"
        >
          <option value="" disabled>
            {links.find(([k]) => k === active)?.[1]}
          </option>
          {links.map(([k, v]) => (
            <option key={k} value={k}>
              {v}
            </option>
          ))}
        </select>
      </label>
      <div className="hidden space-y-1 2xl:block">
        <p className="mb-3 flex items-center gap-2 px-2 pt-1 text-xs font-semibold text-slate-500">
          <Navigation size={14} />
          Form bölümleri
        </p>
        {links.map(([k, v]) => (
          <button
            type="button"
            key={k}
            aria-current={active === k ? "location" : undefined}
            onClick={() => go(k)}
            className={
              "block w-full rounded-lg px-2 py-2 text-left text-[13px] font-semibold " +
              (active === k
                ? "bg-blue-50 text-blue-700"
                : "text-slate-600 hover:bg-slate-50")
            }
          >
            {v}
          </button>
        ))}
      </div>
    </nav>
  );
}
