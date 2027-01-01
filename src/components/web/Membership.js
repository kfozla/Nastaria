"use client";
import { useState, useEffect, useContext } from "react";
import api from "@/app/lib/apiClient";
import { note, input, states } from "@/components/tanim/common";
import {
  Field,
  Choice,
  Toggle,
  Tabs,
  Btn,
  Tag,
  Photo,
  Notice,
  grid,
  muted,
  Catalog,
  regionOptions,
  error,
  useLinks,
  find,
} from "./ui";

export function Filters({ f, set, tur }) {
  const c = useContext(Catalog),
    r = f.filtre,
    change = (x) => set({ filtre: { ...r, ...x } });
  const attrs = { f: r, set: change, num: true };
  const defs = (t) =>
    Object.fromEntries(
      c.tanimlar.filter((x) => x.tur === t).map((x) => [x.id, x.ad]),
    );
  const categories = c.sayfalar
    .filter((x) => x.tur === "kategori")
    .map((x) => ({ ...x, ad: x.ad + (x.aktif ? "" : " · Taslak") }));
  return (
    <div className="space-y-5">
      {tur !== "blog" && (
        <>
          <Tabs
            value={r.mod}
            data={{ manuel: "Manuel", oto: "Otomatik", karma: "Karma" }}
            set={(mod) => change({ mod })}
          />
          <p className={note}>
            {
              {
                manuel: "Sadece elle eklediğiniz villalar yer alır.",
                oto: "Kurallar belirleyicidir. Elle verilen kararlar bu modda devre dışıdır.",
                karma:
                  "Önce kurallar uygulanır, sonra elle eklediğiniz veya hariç tuttuğunuz villalar dikkate alınır.",
              }[r.mod]
            }
          </p>
        </>
      )}
      {(r.mod !== "manuel" || tur === "blog") && (
        <>
          <Choice
            items={regionOptions(c.bolgeler)}
            selected={r.bolgeler}
            onChange={(bolgeler) => change({ bolgeler })}
            t="Bölgeler"
          />
          {tur !== "blog" && (
            <Toggle
              checked={r.altBolgeler}
              onChange={(altBolgeler) => change({ altBolgeler })}
            >
              Alt bölgeleri dahil et
            </Toggle>
          )}
          {tur !== "kategori" && (
            <Choice
              items={categories}
              selected={r.kategoriler}
              onChange={(kategoriler) => change({ kategoriler })}
              t="Villa kategorileri"
            />
          )}
          {tur === "blog" ? (
            <Choice
              t="İlgili villalar"
              items={c.villalar}
              selected={f.uyeler.map((x) => x.id)}
              order
              onChange={(ids) =>
                set({
                  uyeler: ids.map((id, i) => ({
                    id,
                    durum: "dahil",
                    sira: i + 1,
                  })),
                })
              }
            />
          ) : (
            <>
              <Choice
                items={c.ozellikler}
                selected={r.ozellikler}
                onChange={(ozellikler) => change({ ozellikler })}
                t="Emlak özellikleri"
              />
              <div className={muted}>
                <Tabs
                  value={r.tumu ? "hepsi" : "biri"}
                  data={{ biri: "En az biri", hepsi: "Tümü" }}
                  set={(v) => change({ tumu: v === "hepsi" })}
                />
                <p className={note}>
                  Bu seçim {tur === "liste" ? "aktif kategoriler ve " : ""}
                  özellikler için geçerli. Seçilen bölgelerden biri ve diğer
                  filtrelerin tamamı ayrıca sağlanmalı. Koşul yoksa otomatik
                  eşleşme yapılmaz.
                </p>
              </div>
              <div className={grid}>
                <Field
                  {...attrs}
                  t="Emlak tipi"
                  k="tip"
                  options={{ "": "Tümü", 0: "Villa", 1: "Apart" }}
                />
                <Field {...attrs} t="En az yatak odası" k="oda" min={1} />
                <Field {...attrs} t="En az kapasite" k="min" min={1} />
                <Field {...attrs} t="En fazla kapasite" k="max" min={1} />
                <Field
                  {...attrs}
                  t="Havuz tipi"
                  k="havuz"
                  num={false}
                  options={{
                    "": "Tümü",
                    ...Object.fromEntries(
                      c.havuzlar.filter(Boolean).map((x) => [x, x]),
                    ),
                  }}
                />
                <Field
                  {...attrs}
                  t="Havuz korunak düzeyi"
                  k="korunak"
                  options={{
                    "": "Tümü",
                    0: "Korunaksız",
                    1: "Yarı korunaklı",
                    2: "Tam korunaklı",
                  }}
                />
                <Field
                  {...attrs}
                  t="Ev kuralı"
                  k="kural"
                  options={{ "": "Aranmasın", ...defs("kural") }}
                />
                <Field
                  {...attrs}
                  t="Kural durumu"
                  k="durum"
                  num={false}
                  disabled={!r.kural}
                  options={states.kural}
                />
                <Field
                  {...attrs}
                  t="Yakındaki yer"
                  k="mesafe"
                  options={{ "": "Aranmasın", ...defs("mesafe") }}
                  set={(x) => change(x.mesafe ? x : { ...x, metre: null })}
                />
                <Field
                  {...attrs}
                  t="En fazla uzaklık (m)"
                  k="metre"
                  disabled={!r.mesafe}
                  min={1}
                />
              </div>
              <p className={note}>
                Uzaklık en yakın aktif konuma kuş uçuşu hesaplanır. Konumu
                bilinmeyen villalar mesafe koşulunu karşılamaz.
              </p>
            </>
          )}
        </>
      )}
    </div>
  );
}

export function Membership({ f, set, tur }) {
  const c = useContext(Catalog),
    [state, update] = useState({}),
    [q, search] = useState(""),
    [view, filter] = useState(tur === "bolge" ? "in" : "all"),
    [page, setPage] = useState(0);
  const payload = JSON.stringify({
    filtre: f.filtre,
    uyeler: f.uyeler,
    bolgeId: f.bolgeId,
  });
  useEffect(() => {
    let dead = false;
    const timer = setTimeout(
      () =>
        api
          .post("/web/eslesme/" + tur, JSON.parse(payload))
          .then((r) => {
            if (!dead) update({ data: r.data, payload });
          })
          .catch((e) => {
            if (!dead) update({ error: error(e), payload });
          }),
      260,
    );
    return () => {
      dead = true;
      clearTimeout(timer);
    };
  }, [tur, payload]);
  const villas = new Map(c.villalar.map((x) => [x.id, x])),
    reg = new Map(c.bolgeler.map((x) => [x.id, x.ad]));
  const all = (state.data || []).filter((x) => villas.has(x.id)),
    inc = all.filter((x) => x.dahil);
  const rows = all.filter(
    (x) => (view === "all" || x.dahil) && find(villas.get(x.id).ad, q),
  );
  const end = Math.max(0, Math.ceil(rows.length / 12) - 1),
    p = Math.min(page, end),
    visible = rows.slice(p * 12, p * 12 + 12);
  const links = useLinks(
    visible.map((x) => x.id),
    true,
  );
  const edit = (id, diff) => {
    const row = {
      id,
      durum: "oto",
      sira: 0,
      vitrin: false,
      ...f.uyeler.find((a) => a.id === id),
      ...diff,
    };
    set({ uyeler: [...f.uyeler.filter((x) => x.id !== id), row] });
  };
  return (
    <div className="space-y-4">
      {tur !== "bolge" && <Filters f={f} set={set} tur={tur} />}
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 pt-5">
        <h3 className="font-semibold text-slate-900">
          {state.payload !== payload
            ? "Hesaplanıyor…"
            : inc.length +
              " villa · " +
              inc.filter((x) => villas.get(x.id).yayinda).length +
              " yayında"}
        </h3>
        {tur !== "bolge" && (
          <Tabs
            data={{ all: "Tüm portföy", in: "Seçilenler" }}
            value={view}
            set={(s) => {
              filter(s);
              setPage(0);
            }}
          />
        )}
      </div>
      <Notice bad>{state.error}</Notice>
      <input
        placeholder="Villa adına göre ara"
        className={input}
        value={q}
        onChange={(e) => {
          search(e.target.value);
          setPage(0);
        }}
      />
      {tur !== "bolge" && (
        <p className={note}>
          Öne çıkanlar önce gelir. Ardından küçük sıra numaraları, en son sıra
          verilmeyenler gösterilir.
        </p>
      )}
      <div className="divide-y divide-slate-100">
        {visible.map((x) => {
          let v = villas.get(x.id),
            u = f.uyeler.find((i) => i.id === x.id);
          return (
            <div key={x.id} className="flex flex-wrap items-center gap-3 py-3">
              <Photo url={links[x.id]} />
              <div className="min-w-32 flex-1">
                <b className="text-sm text-slate-900">{v.ad}</b>
                <div className={note}>
                  {reg.get(v.bolgeId)} · {v.kapasite} kişi
                  {v.yayinda ? "" : " · Taslak"}
                </div>
              </div>
              <Tag ok={x.dahil}>
                {x.dahil
                  ? x.otomatik
                    ? "Eşleşti"
                    : "Dahil"
                  : x.otomatik
                    ? "Hariç"
                    : "Seçilmedi"}
              </Tag>
              {tur !== "bolge" && (
                <div className="flex flex-wrap items-center gap-2">
                  <select
                    aria-label={v.ad + " kararı"}
                    className={input + " max-w-32"}
                    disabled={f.filtre.mod === "oto"}
                    value={f.filtre.mod === "oto" ? "oto" : u?.durum || "oto"}
                    onChange={(e) => edit(x.id, { durum: e.target.value })}
                  >
                    <option value="oto">Varsayılan</option>
                    <option value="dahil">Dahil et</option>
                    <option value="haric">Hariç tut</option>
                  </select>
                  <input
                    aria-label={v.ad + " sıra"}
                    type="number"
                    min="0"
                    placeholder="Sıra"
                    disabled={!x.dahil}
                    className={input + " max-w-20"}
                    value={x.sira || ""}
                    onChange={(e) =>
                      edit(x.id, { sira: Number(e.target.value) })
                    }
                  />
                  <Toggle
                    checked={x.vitrin}
                    onChange={(vitrin) => edit(x.id, { vitrin })}
                  >
                    Öne çıkar
                  </Toggle>
                </div>
              )}
            </div>
          );
        })}
      </div>
      {!visible.length && state.data && (
        <p className={note}>Eşleşen villa bulunamadı.</p>
      )}
      {end > 0 && (
        <div className="flex items-center justify-end gap-3 text-sm">
          <Btn disabled={!p} onClick={() => setPage(p - 1)}>
            Önceki
          </Btn>
          {p + 1} / {end + 1}
          <Btn disabled={p === end} onClick={() => setPage(p + 1)}>
            Sonraki
          </Btn>
        </div>
      )}
    </div>
  );
}
