"use client";
import { useState, useContext } from "react";
import { Plus, Eye, ChevronRight, PanelsTopLeft } from "lucide-react";
import RichTextEditor from "@/components/ayarlar/richTextEditor";
import HtmlContent from "@/components/common/HtmlContent";
import api from "@/app/lib/apiClient";
import { primary, note } from "@/components/tanim/common";
import {
  Field,
  Toggle,
  Catalog,
  Upload,
  Grip,
  Tabs,
  Choice,
  Notice,
  Tag,
  Btn,
  Photo,
  useLinks,
  error,
  types,
  grid,
  muted,
} from "./ui";

const homeTypes = {
  hero: "Manşet ve arama",
  manuel: "Seçili villalar",
  son: "Yeni eklenen villalar",
  kategori: "Kategori villaları",
  bolge: "Bölge villaları",
  liste: "Özel liste",
  indirim: "İndirimli villalar",
  firsat: "Kısa konaklama fırsatları",
  kategoriler: "Popüler kategoriler",
  bolgeler: "Popüler bölgeler",
  yazilar: "Blog yazıları",
  yorumlar: "Onaylı yorumlar",
  sss: "Sıkça sorulan sorular",
  metin: "Metin ve SEO içeriği",
};
const navTypes = {
  ana: "Ana sayfa",
  grup: "Açılır grup",
  villalar: "Tüm villalar",
  ...Object.fromEntries(Object.entries(types).slice(0, 5)),
  yazilar: "Blog ana sayfası",
  sss: "SSS",
  iletisim: "İletişim",
  link: "Özel bağlantı",
};
const blank = (nav, konum) => ({
  kod: crypto.randomUUID(),
  tip: nav ? "link" : "hero",
  konum,
  ust: "",
  baslik: "",
  alt: "",
  icerik: "",
  url: "",
  buton: "",
  resim: "",
  video: "",
  arama: true,
  aktif: true,
  mobil: true,
  masaustu: true,
  renk: "#ffffff",
  duzen: "grid",
  adet: 8,
  villalar: [],
});

function Preview({ p }) {
  const [state, put] = useState({}),
    [busy, wait] = useState(false),
    sig = JSON.stringify(p);
  async function resolve() {
    wait(true);
    try {
      const r = await api.post("/web/vitrin", p, { timeout: 45000 });
      put({ rows: r.data, sig });
    } catch (e) {
      put({ err: error(e), sig });
    } finally {
      wait(false);
    }
  }
  const rows = state.sig === sig ? state.rows : null;
  const links = useLinks([p.resim, ...(rows || []).map((x) => x.kapak)]),
    covers = useLinks(
      (rows || []).map((x) => x.id),
      true,
    );
  const dynamic = !["hero", "metin"].includes(p.tip);
  return (
    <div
      className="space-y-3 rounded-xl border border-slate-200 p-4"
      style={{ backgroundColor: p.renk }}
    >
      {p.resim && <Photo big url={links[p.resim]} />}
      <h4 className="text-lg font-bold text-slate-900">{p.baslik}</h4>
      <p className="text-sm text-slate-600">{p.alt}</p>
      {p.tip === "metin" && <HtmlContent html={p.icerik} />}
      {p.tip === "hero" && p.arama && (
        <div className="rounded-xl border border-slate-200 bg-white p-3 text-sm text-slate-500">
          Bölge · Giriş ve çıkış · Kişi sayısı
        </div>
      )}
      {dynamic && (
        <>
          <Btn disabled={busy} onClick={resolve}>
            <Eye size={16} />
            {busy ? "Yükleniyor…" : "İçeriği önizle"}
          </Btn>
          <Notice bad>{state.err}</Notice>
          {rows && (
            <div
              className={
                p.duzen === "slider"
                  ? "flex gap-3 overflow-auto pb-3"
                  : "grid gap-3 sm:grid-cols-2 lg:grid-cols-3"
              }
            >
              {!rows.length && (
                <p className={note}>Yayında olan bir eşleşme yok.</p>
              )}
              {rows.map((x, i) => (
                <div
                  key={i}
                  className="flex min-w-36 items-center gap-3 rounded-xl border border-slate-200 bg-white p-2 text-sm"
                >
                  {(x.id || x.kapak) && (
                    <Photo url={covers[x.id] || links[x.kapak]} />
                  )}
                  <span>{x.ad}</span>
                </div>
              ))}
            </div>
          )}
        </>
      )}
      {p.buton && <Tag>{p.buton}</Tag>}
    </div>
  );
}

export default function Builder({ tur, f, set }) {
  const c = useContext(Catalog),
    nav = tur === "menu",
    [pos, position] = useState("ust"),
    [open, toggle] = useState(null);
  const options = nav ? navTypes : homeTypes;
  const all = f.parcalar,
    list = nav ? all.filter((x) => x.konum === pos) : all;
  function replace(rows) {
    const clean = rows.map((x) =>
      x.ust && !rows.some((y) => y.kod === x.ust && y.tip === "grup")
        ? { ...x, ust: "" }
        : x,
    );
    set({
      parcalar: nav ? [...all.filter((x) => x.konum !== pos), ...clean] : clean,
    });
  }
  const suggested = c.sayfalar.filter(
    (x) =>
      x.aktif &&
      (nav
        ? x.menu
        : x.anasayfa && ["bolge", "kategori", "liste"].includes(x.tur)) &&
      !list.some((p) => p.hedef === x.id),
  );
  function include(x) {
    const p = { ...blank(nav, pos), tip: x.tur, hedef: x.id, baslik: x.ad };
    replace([...list, p]);
    toggle(p.kod);
  }
  function add() {
    const item = blank(nav, pos);
    replace([...list, item]);
    toggle(item.kod);
  }
  return (
    <>
      {nav && (
        <Tabs
          data={{ ust: "Üst menü", alt: "Alt menü" }}
          value={pos}
          set={position}
        />
      )}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className={note}>
          {list.length} {nav ? "bağlantı" : "bölüm"} · Sürükleyerek veya oklarla
          sıralayın.
        </span>
        <button type="button" className={primary} onClick={add}>
          <Plus size={16} />
          {nav ? "Menü öğesi ekle" : "Bölüm ekle"}
        </button>
      </div>
      {suggested.length > 0 && (
        <details className={muted}>
          <summary className="cursor-pointer text-sm font-semibold text-slate-700">
            Öne çıkarılan sayfalardan ekle · {suggested.length}
          </summary>
          <div className="flex flex-wrap gap-2">
            {suggested.map((x) => (
              <Btn key={x.id} onClick={() => include(x)}>
                <Plus size={14} />
                {x.ad}
              </Btn>
            ))}
          </div>
        </details>
      )}
      {nav && list.length > 0 && (
        <div className="flex flex-wrap gap-4 rounded-xl bg-slate-900 p-4 text-sm text-white">
          {list
            .filter((p) => p.aktif && !p.ust)
            .map((p) => (
              <div key={p.kod}>
                <b>{p.baslik || "Yeni öğe"}</b>
                {list
                  .filter((x) => x.aktif && x.ust === p.kod)
                  .map((x) => (
                    <div key={x.kod} className="mt-2 text-xs text-teal-200">
                      {x.baslik}
                    </div>
                  ))}
              </div>
            ))}
        </div>
      )}
      {!list.length && (
        <div className="rounded-2xl border border-dashed border-slate-300 py-12 text-center text-sm text-slate-500">
          <PanelsTopLeft className="mx-auto mb-3 text-blue-600" />
          İlk {nav ? "menü öğesini" : "bölümü"} ekleyerek başlayın.
        </div>
      )}
      {list.map((p, i) => {
        const patch = (x) =>
            replace(list.map((a) => (a.kod === p.kod ? { ...a, ...x } : a))),
          attrs = { f: p, set: patch };
        const targets = c.sayfalar.filter((x) => x.tur === p.tip);
        const related = [
          "bolge",
          "kategori",
          "liste",
          "sayfa",
          "blog",
        ].includes(p.tip);
        return (
          <section
            key={p.kod}
            className="min-w-0 rounded-xl border border-slate-200 bg-white p-3 sm:p-4"
          >
            <Grip i={i} list={list} set={replace}>
              <button
                type="button"
                aria-expanded={open === p.kod}
                onClick={() => toggle(p.kod === open ? null : p.kod)}
                className="flex min-w-36 flex-1 items-center gap-2 text-left text-sm font-semibold text-slate-900"
              >
                <ChevronRight
                  className={open === p.kod ? "rotate-90" : ""}
                  size={16}
                />
                <span className="break-words">
                  {p.baslik || options[p.tip]}
                  <small className="block font-normal text-slate-500">
                    {p.ust
                      ? list.find((y) => y.kod === p.ust)?.baslik + " / "
                      : ""}
                    {options[p.tip]}
                  </small>
                </span>
              </button>
              <Tag ok={p.aktif}>{p.aktif ? "Aktif" : "Kapalı"}</Tag>
            </Grip>
            {open === p.kod && (
              <div className="mt-4 space-y-4 border-t border-slate-100 pt-4">
                <div className={grid}>
                  <Field
                    {...attrs}
                    k="tip"
                    t={nav ? "Hedef türü" : "İçerik kaynağı"}
                    options={options}
                    set={({ tip }) =>
                      patch({
                        tip,
                        hedef: null,
                        url: "",
                        villalar: [],
                        ust: tip === "grup" ? "" : p.ust,
                      })
                    }
                  />
                  <Field {...attrs} k="baslik" t="Başlık" maxLength={180} />
                  {nav && p.tip !== "grup" && (
                    <Field
                      {...attrs}
                      k="ust"
                      t="Üst grup"
                      options={{
                        "": "Ana düzey",
                        ...Object.fromEntries(
                          list
                            .filter((a) => a.tip === "grup" && a.kod !== p.kod)
                            .map((x) => [x.kod, x.baslik]),
                        ),
                      }}
                    />
                  )}
                  {related && (
                    <Field
                      {...attrs}
                      k="hedef"
                      t={types[p.tip]}
                      num
                      options={{
                        "": "Seçin",
                        ...Object.fromEntries(
                          targets.map((x) => [
                            x.id,
                            x.ad + (x.aktif ? "" : " · Taslak"),
                          ]),
                        ),
                      }}
                    />
                  )}
                  {!nav && (
                    <>
                      <Field
                        {...attrs}
                        t="Alt başlık"
                        k="alt"
                        maxLength={500}
                      />
                      <Field
                        {...attrs}
                        k="buton"
                        t="Buton metni"
                        maxLength={80}
                      />
                    </>
                  )}
                  {(!nav || p.tip === "link") && (
                    <Field
                      {...attrs}
                      k="url"
                      t="Bağlantı"
                      placeholder="/villalar veya https://…"
                    />
                  )}
                </div>
                {!nav && (
                  <>
                    {p.tip === "manuel" && (
                      <Choice
                        t="Villalar"
                        order
                        items={c.villalar}
                        selected={p.villalar}
                        onChange={(villalar) => patch({ villalar })}
                      />
                    )}
                    {p.tip === "hero" && (
                      <>
                        <Upload
                          t="Manşet görseli"
                          value={p.resim}
                          onChange={(resim) => patch({ resim })}
                        />
                        <Field
                          {...attrs}
                          k="video"
                          t="Video adresi"
                          placeholder="https://…"
                        />
                        <Toggle
                          checked={p.arama}
                          onChange={(arama) => patch({ arama })}
                        >
                          Arama formunu göster
                        </Toggle>
                      </>
                    )}
                    {p.tip === "metin" && (
                      <RichTextEditor
                        value={p.icerik}
                        onChange={(icerik) => patch({ icerik })}
                      />
                    )}
                    {!["metin", "hero"].includes(p.tip) && (
                      <div className={grid}>
                        <Field
                          {...attrs}
                          k="adet"
                          t="Gösterim sayısı"
                          num
                          min={1}
                          max={100}
                        />
                        <Field
                          {...attrs}
                          k="duzen"
                          t="Yerleşim"
                          options={{ grid: "Izgara", slider: "Kaydırmalı" }}
                        />
                      </div>
                    )}
                    {["kategoriler", "bolgeler"].includes(p.tip) && (
                      <p className={note}>
                        Ana sayfada göster seçeneği açık olan aktif kayıtlar
                        sıralanır.
                      </p>
                    )}
                    <div className={muted}>
                      <Field
                        {...attrs}
                        t="Arka plan"
                        k="renk"
                        type="color"
                        style={{ height: 46 }}
                      />
                      <div className="flex flex-wrap gap-4">
                        <Toggle
                          checked={p.mobil}
                          onChange={(mobil) => patch({ mobil })}
                        >
                          Mobil
                        </Toggle>
                        <Toggle
                          checked={p.masaustu}
                          onChange={(masaustu) => patch({ masaustu })}
                        >
                          Masaüstü
                        </Toggle>
                      </div>
                    </div>
                    <Preview p={p} />
                  </>
                )}
                <div className="flex flex-wrap gap-4">
                  <Toggle
                    checked={p.aktif}
                    onChange={(aktif) => patch({ aktif })}
                  >
                    Aktif
                  </Toggle>
                  {nav && p.tip !== "grup" && (
                    <Toggle
                      checked={p.yeniSekme}
                      onChange={(yeniSekme) => patch({ yeniSekme })}
                    >
                      Yeni sekmede aç
                    </Toggle>
                  )}
                </div>
              </div>
            )}
          </section>
        );
      })}
    </>
  );
}
