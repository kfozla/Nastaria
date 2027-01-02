"use client";
import { useContext, useState } from "react";
import { Eye, Plus, ChevronDown, ChevronUp, ArrowRight } from "lucide-react";
import api from "@/app/lib/apiClient";
import { note } from "@/components/tanim/common";
import {
  Btn,
  Catalog,
  Choice,
  error,
  Field,
  grid,
  Grip,
  muted,
  Notice,
  Photo,
  Tabs,
  Tag,
  title,
  Toggle,
  types,
} from "./ui";
import QuickList from "./QuickList";

const sources = {
  kategori: "Villa kategorisi",
  bolge: "Bölge",
  liste: "Özel liste",
};
const groups = {
  kategori: "Villa Kategorileri",
  bolge: "Bölgeler",
  diger: "Doğrudan bağlantılar",
};
const sorts = {
  onerilen: "Liste sırası",
  yeni: "En yeni",
  "fiyat-artan": "Fiyat artan",
  "fiyat-azalan": "Fiyat azalan",
  puan: "En yüksek puan",
  indirim: "En yüksek indirim",
};
const extras = {
  manuel: "Elle seçilen villalar",
  son: "Yeni eklenen villalar",
  indirim: "İndirimli villalar",
};

function Preview({ row }) {
  const [data, show] = useState(null);
  const [busy, wait] = useState(false);
  const [err, report] = useState("");
  async function load() {
    wait(true);
    report("");
    try {
      const res = await api.post("/web/vitrin", row, { timeout: 30000 });
      show(res.data);
    } catch (e) {
      report(error(e));
    } finally {
      wait(false);
    }
  }
  return (
    <div className="space-y-3">
      <Btn disabled={busy} onClick={data ? () => show(null) : load}>
        <Eye size={15} />
        {busy ? "Yükleniyor…" : data ? "Önizlemeyi kapat" : "Villaları önizle"}
      </Btn>
      <Notice bad>{err}</Notice>
      {data &&
        (data.ogeler.length ? (
          <div className={muted}>
            <h4 className={title}>{data.baslik}</h4>
            {data.alt && <p className={note}>{data.alt}</p>}
            <div
              className={
                row.duzen === "slider"
                  ? "flex gap-3 overflow-x-auto pb-2"
                  : "grid gap-3 sm:grid-cols-2 xl:grid-cols-3"
              }
            >
              {data.ogeler.map((x) => (
                <div
                  key={x.id}
                  className="flex min-w-0 items-center gap-3 rounded-xl border border-slate-100 bg-white p-3"
                  style={
                    row.duzen === "slider" ? { flex: "0 0 215px" } : undefined
                  }
                >
                  <Photo url={x.kapak?.kucuk || x.kapak?.orta} />
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold">{x.ad}</p>
                    <p className={note}>
                      {x.bolge} · {x.kapasite} kişi
                    </p>
                  </div>
                </div>
              ))}
            </div>
            {data.url && (
              <p className="break-all text-xs font-semibold text-blue-700">
                {data.buton} → {data.url}
              </p>
            )}
          </div>
        ) : (
          <Notice>
            Yayında ve geçerli bir adresi olan eşleşme yok. Bu liste ana sayfada
            görünmez.
          </Notice>
        ))}
    </div>
  );
}

function RowFields({ row, change, page, menu }) {
  const c = useContext(Catalog);
  const field = { f: row, set: change };
  return (
    <div className="mt-4 space-y-4 border-t border-slate-100 pt-4">
      <div className={grid}>
        <Field
          {...field}
          k="baslik"
          t={menu ? "Menüdeki ad" : "Bölüm başlığı"}
          maxLength={180}
          placeholder={page?.ad || extras[row.tip]}
        />
        {menu ? (
          <Field {...field} k="ust" t="Konum" options={groups} />
        ) : (
          <>
            <Field
              {...field}
              k="alt"
              t="Kısa açıklama"
              maxLength={500}
              placeholder={page?.ozet || "İsteğe bağlı"}
            />
            <Field
              {...field}
              k="duzen"
              t="Görünüm"
              options={{ slider: "Slider", grid: "Izgara" }}
            />
            <Field
              {...field}
              k="adet"
              t="En fazla villa"
              num
              min={1}
              max={100}
            />
            <Field {...field} k="siralama" t="Sıralama" options={sorts} />
            {row.tumunuGoster && row.tip !== "manuel" && (
              <Field
                {...field}
                k="buton"
                t="Bağlantı metni"
                placeholder="Tümünü gör"
                maxLength={80}
              />
            )}
          </>
        )}
      </div>
      {row.tip === "manuel" && (
        <Choice
          t="Villalar"
          items={c.villalar}
          order
          selected={row.villalar}
          onChange={(villalar) => change({ villalar })}
        />
      )}
      <div className="flex flex-wrap gap-4">
        <Toggle checked={row.aktif} onChange={(aktif) => change({ aktif })}>
          Aktif
        </Toggle>
        <Toggle
          checked={row.masaustu}
          onChange={(masaustu) => change({ masaustu })}
        >
          Masaüstü
        </Toggle>
        <Toggle checked={row.mobil} onChange={(mobil) => change({ mobil })}>
          Mobil
        </Toggle>
        {!menu && row.tip !== "manuel" && (
          <Toggle
            checked={row.tumunuGoster}
            onChange={(tumunuGoster) => change({ tumunuGoster })}
          >
            Tümünü gör
          </Toggle>
        )}
      </div>
      {!row.masaustu && !row.mobil && (
        <Notice bad>En az bir ekran seçin.</Notice>
      )}
      {!menu && <Preview key={JSON.stringify(row)} row={row} />}
    </div>
  );
}

function MenuPreview({ all, byId, switchGroup }) {
  const [screen, select] = useState("masaustu");
  const visible = all.filter(
    (row) => row.aktif && row[screen] && byId.get(row.hedef)?.aktif,
  );
  const label = (row) => row.baslik || byId.get(row.hedef)?.ad;
  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className={title}>Menü önizlemesi</span>
        <Tabs
          data={{ masaustu: "Masaüstü", mobil: "Mobil" }}
          value={screen}
          set={select}
        />
      </div>
      <div className="relative flex flex-wrap items-center gap-x-5 gap-y-2 rounded-xl bg-slate-900 px-4 py-3 text-sm font-semibold text-white">
        <span>Kiralık Villalar</span>
        {["kategori", "bolge"].map((key) => {
          const links = visible.filter((row) => row.ust === key);
          return (
            <div key={key} className="group sm:relative">
              <button
                type="button"
                className="flex items-center gap-1 hover:text-teal-200"
                onClick={() => switchGroup(key)}
              >
                {groups[key]}
                <ChevronDown size={14} />
              </button>
              <div className="pointer-events-none absolute left-0 top-full z-20 hidden w-full pt-2 group-hover:block sm:w-60">
                <div className="space-y-1 rounded-xl border border-slate-200 bg-white p-3 text-slate-800 shadow-xl">
                  {links.slice(0, 10).map((row) => (
                    <p className="truncate py-1" key={row.kod}>
                      {label(row)}
                    </p>
                  ))}
                  {links.length > 10 && (
                    <p className={note}>+{links.length - 10} bağlantı</p>
                  )}
                  {!links.length && (
                    <p className={note}>Görünür bağlantı yok.</p>
                  )}
                </div>
              </div>
            </div>
          );
        })}
        {visible
          .filter((row) => row.ust === "diger")
          .map((row) => (
            <span className="break-all" key={row.kod}>
              {label(row)}
            </span>
          ))}
      </div>
    </div>
  );
}

export default function Builder({ tur, f, set }) {
  const c = useContext(Catalog);
  const menu = tur === "menu";
  const [group, selectGroup] = useState("kategori");
  const [source, selectSource] = useState("kategori");
  const [id, selectId] = useState("");
  const [open, expand] = useState(null);
  const [creating, create] = useState(false);
  const [added, remember] = useState([]);
  const pages = [...c.sayfalar, ...added].filter((x) => sources[x.tur]);
  const byId = new Map(pages.map((x) => [x.id, x]));
  const all = f.parcalar;
  const rows = menu ? all.filter((p) => p.ust === group) : all;
  const available = pages.filter(
    (x) => x.tur === source && (!menu || !all.some((p) => p.hedef === x.id)),
  );
  const options = Object.fromEntries(
    available.map((x) => [x.id, x.ad + (x.aktif ? "" : " · Taslak")]),
  );
  function switchGroup(key) {
    selectGroup(key);
    selectSource(key === "diger" ? "liste" : key);
    selectId("");
    expand(null);
  }
  function replace(list) {
    set({
      parcalar: menu ? [...all.filter((x) => x.ust !== group), ...list] : list,
    });
  }
  function append(page) {
    const kod = crypto.randomUUID();
    const row = {
      kod,
      tip: page?.tur || source,
      hedef: page?.id ?? null,
      konum: "ust",
      ust: menu ? group : "",
      baslik: page ? "" : extras[source],
      alt: "",
      aktif: true,
      mobil: true,
      masaustu: true,
      duzen: "slider",
      adet: 8,
      siralama: "onerilen",
      tumunuGoster: true,
      buton: "",
      villalar: [],
    };
    replace([...rows, row]);
    expand(kod);
    selectId("");
  }
  function change(row, patch) {
    replace(rows.map((p) => (p.kod === row.kod ? { ...p, ...patch } : p)));
    if (patch.ust) {
      switchGroup(patch.ust);
      expand(row.kod);
    }
  }
  return (
    <>
      {menu && (
        <>
          <MenuPreview all={all} byId={byId} switchGroup={switchGroup} />
          <Tabs data={groups} value={group} set={switchGroup} />
        </>
      )}
      <div className={muted}>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className={title}>
            {menu ? groups[group] : "Villa listesi ekle"}
          </h3>
          <Btn onClick={() => create(!creating)}>
            {creating ? "Formu kapat" : "Yeni bağımsız liste"}
          </Btn>
        </div>
        {creating ? (
          <QuickList
            onCancel={() => create(false)}
            onCreate={(page) => {
              remember([...added, page]);
              create(false);
              append(page);
            }}
          />
        ) : (
          <>
            <div className="grid items-end gap-3 lg:grid-cols-[1fr_2fr_auto]">
              <Field
                f={{ source }}
                k="source"
                t="Kaynak"
                options={
                  menu
                    ? sources
                    : { ...sources, son: extras.son, indirim: extras.indirim }
                }
                set={(v) => {
                  selectSource(v.source);
                  selectId("");
                }}
              />
              {sources[source] ? (
                <Field
                  f={{ id: id || "0" }}
                  k="id"
                  t="Sayfa"
                  set={(v) => selectId(v.id === "0" ? "" : v.id)}
                  options={{
                    0: available.length
                      ? "Sayfa seçin"
                      : "Eklenebilir sayfa yok",
                    ...options,
                  }}
                />
              ) : (
                <p className={note}>Villalar otomatik seçilir.</p>
              )}
              <Btn
                disabled={!!sources[source] && !id}
                onClick={() => append(byId.get(Number(id)))}
              >
                <Plus size={16} />
                {menu ? "Menüye ekle" : "Bölüm ekle"}
              </Btn>
            </div>
            <p className={note}>
              {menu
                ? "Bağlantı adresleri sayfa değiştiğinde güncellenir. Bir sayfa menüde yalnızca bir yerde görünür."
                : "Sırayı sürükleyerek veya oklarla değiştirin. Boş başlık ve açıklama kaynak sayfadan alınır."}
            </p>
          </>
        )}
      </div>
      {rows.map((row, i) => {
        const page = byId.get(row.hedef);
        const active = open === row.kod;
        return (
          <div
            key={row.kod}
            className="rounded-xl border border-slate-200 bg-white p-4"
          >
            <Grip i={i} list={rows} set={replace}>
              <button
                type="button"
                aria-expanded={active}
                onClick={() => expand(active ? null : row.kod)}
                className="flex min-w-36 flex-1 items-center gap-3 text-left"
              >
                <span className="rounded-lg bg-blue-50 px-2 py-1 text-xs font-bold text-blue-700">
                  {i + 1}
                </span>
                <span className="min-w-0">
                  <span className="block truncate text-sm font-semibold text-slate-900">
                    {row.baslik ||
                      page?.ad ||
                      extras[row.tip] ||
                      "Kaynak bulunamadı"}
                  </span>
                  <span className="block truncate text-xs text-slate-500">
                    {page
                      ? types[row.tip] + " · /" + page.slug
                      : extras[row.tip]}
                    {menu
                      ? ""
                      : " · " +
                        (row.duzen === "slider" ? "Slider" : "Izgara") +
                        " · " +
                        row.adet +
                        " villa"}
                  </span>
                </span>
                {active ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
              </button>
              <Tag ok={row.aktif && (!row.hedef || page?.aktif)}>
                {!row.aktif
                  ? "Kapalı"
                  : row.hedef && !page?.aktif
                    ? "Kaynak yayında değil"
                    : row.mobil && row.masaustu
                      ? "Aktif"
                      : row.mobil
                        ? "Mobil"
                        : "Masaüstü"}
              </Tag>
            </Grip>
            {active && (
              <RowFields
                menu={menu}
                page={page}
                row={row}
                change={(patch) => change(row, patch)}
              />
            )}
          </div>
        );
      })}
      {!rows.length && (
        <div className="flex items-center justify-center gap-2 rounded-xl border border-dashed border-slate-200 p-7 text-sm text-slate-500">
          <ArrowRight size={16} />
          Henüz eklenmiş bir {menu ? "bağlantı" : "liste"} yok.
        </div>
      )}
    </>
  );
}
