"use client";
import { useState, useEffect } from "react";
import {
  Globe2,
  Save,
  Plus,
  Trash2,
  Pencil,
  ArrowLeft,
  Layers3,
  MapPin,
  Search,
  ChevronRight,
  FolderTree,
  Loader2,
} from "lucide-react";
import PageBanner, {
  BannerAction,
  RefreshAction,
} from "@/components/common/PageBanner";
import { note, input, primary, Icon } from "@/components/tanim/common";
import { status, SeoBadge } from "@/components/seo/SeoEditor";
import SikcaSorulanSorular from "@/components/ayarlar/sikcaSorulanSorular";
import api from "@/app/lib/apiClient";
import {
  createBolge,
  updateBolge,
  deleteBolge,
} from "@/app/services/bolge.service";
import Builder from "./Builder";
import PageFields, { Contact, initial } from "./PageFields";
import { Settings } from "./WebSeo";
import {
  Btn,
  Notice,
  Tag,
  Photo,
  Field,
  Catalog,
  muted,
  title,
  titles,
  types,
  card,
  error,
  durumlar,
  regionOptions,
  find,
  useLinks,
} from "./ui";

const descriptions = {
  kategori:
    "Villaları özelliklerine göre gruplandırın, istisnaları ve sıralamayı belirleyin.",
  bolge:
    "Bölge ve alt bölgelerindeki villaları tek bir kiralık villa sayfasında listeleyin.",
  liste:
    "Villaları elle seçin, özelliklerle filtreleyin veya iki yöntemi birleştirin. Her listenin kendi adresi ve SEO ayarları vardır.",
  anasayfa:
    "Ana sayfadaki villa listelerini ve slider’ları sıralayın. Diğer bölümlerin yerleşimi müşteri sitesinde sabittir.",
  menu: "Açılır menüleri düzenleyin. Özel listelerinizi doğrudan üst menüye de ekleyebilirsiniz.",
  ayar: "Müşteri sitesinin markasını, bağlantılarını ve yayın tercihlerini düzenleyin.",
  seo: "Ana sayfa önizlemesini, ölçüm kimliklerini ve eski bağlantıları yönetin.",
  sayfa:
    "Kurumsal metinleri güncelleyin veya yeni bir içerik sayfası hazırlayın.",
  blog: "Gezi yazılarını ilgili villalar, bölgeler ve kategorilerle ilişkilendirin.",
  yorum: "Misafir yorumlarını villalarla eşleştirin ve yayına alın.",
  talep:
    "Gelen talepleri kaydedin, görüşme notlarını ve geri dönüşleri takip edin.",
  sss: "Sık sorulan soruları düzenleyin ve yayın sırasını belirleyin.",
};
function Records({ tur, data, adet, edit, c }) {
  const [q, search] = useState(""),
    [filter, select] = useState(""),
    [page, go] = useState(1);
  const lead = tur === "talep",
    review = tur === "yorum";
  const rows = data.filter(
    (x) =>
      find([x.ad, x.seo.slug, x.ozet, x.telefon, x.email].join(" "), q) &&
      (!filter ||
        (lead
          ? x.durum === filter
          : filter === "seo"
            ? status(x.seo, x.ad) !== "tam"
            : x.aktif === (filter === "aktif"))),
  );
  const last = Math.max(1, Math.ceil(rows.length / 20)),
    p = Math.min(last, page),
    visible = rows.slice((p - 1) * 20, p * 20);
  const photos = useLinks(visible.map((x) => x.kapak));
  return (
    <section className="min-w-0 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      <div className="flex flex-wrap items-center gap-3 p-4">
        <label className="relative min-w-40 flex-1">
          <Search className="absolute left-3 top-3 text-slate-400" size={17} />
          <input
            aria-label="Kayıtlarda ara"
            className={input + " pl-10"}
            placeholder="Kayıtlarda ara…"
            value={q}
            onChange={(e) => {
              search(e.target.value);
              go(1);
            }}
          />
        </label>
        <select
          aria-label="Durum filtresi"
          className={input + " max-w-52"}
          value={filter}
          onChange={(e) => {
            select(e.target.value);
            go(1);
          }}
        >
          <option value="">Tüm durumlar</option>
          {lead ? (
            Object.entries(durumlar).map(([k, t]) => (
              <option key={k} value={k}>
                {t}
              </option>
            ))
          ) : (
            <>
              <option value="aktif">{review ? "Onaylı" : "Aktif"}</option>
              <option value="pasif">{review ? "Bekleyen" : "Taslak"}</option>
              {!review && <option value="seo">SEO eksiği var</option>}
            </>
          )}
        </select>
        <Tag>{rows.length} kayıt</Tag>
      </div>
      <div className="hidden grid-cols-[minmax(180px,1fr)_145px_125px_115px_110px] gap-3 border-y border-slate-100 bg-slate-50 px-5 py-3 text-xs font-medium text-slate-500 lg:grid">
        <span>{types[tur]}</span>
        <span>{review || lead ? "Villa" : "İçerik"}</span>
        <span>{review ? "Puan" : lead ? "Tarih" : "SEO"}</span>
        <span>Durum</span>
        <span className="text-right">İşlemler</span>
      </div>
      <div className="divide-y divide-slate-100">
        {visible.map((x) => (
          <div
            key={x.id || x.sabit}
            className="flex flex-wrap items-center gap-3 px-5 py-4 text-sm transition hover:bg-blue-50/30 lg:grid lg:grid-cols-[minmax(180px,1fr)_145px_125px_115px_110px]"
          >
            <div className="flex w-full min-w-0 items-center gap-3">
              {!lead &&
                !review &&
                (x.kapak ? (
                  <Photo url={photos[x.kapak]} />
                ) : (
                  <span className="grid size-12 shrink-0 place-items-center rounded-xl bg-teal-50 text-teal-700">
                    <Icon name={x.ikon || "House"} />
                  </span>
                ))}
              <div className="min-w-0">
                <h3 className="truncate font-semibold text-slate-900">
                  {x.ad}
                </h3>
                <p className="truncate text-xs text-slate-500">
                  {review || lead ? x.ozet : "/" + x.seo.slug}
                </p>
              </div>
            </div>
            <span className="truncate text-slate-600">
              {lead || review
                ? c.villalar.find((a) => a.id === x.villa)?.ad || "Genel"
                : adet[x.id] != null
                  ? adet[x.id] + " villa · #" + x.sira
                  : x.sabit
                    ? "Sabit sayfa"
                    : x.tarih || "Sıra " + x.sira}
            </span>
            <span>
              {review ? (
                <span className="text-amber-500">{"★".repeat(x.puan)}</span>
              ) : lead ? (
                x.tarih
              ) : (
                <SeoBadge value={status(x.seo, x.ad)} />
              )}
            </span>
            <span>
              <Tag ok={lead ? x.durum === "yeni" : x.aktif}>
                {lead
                  ? durumlar[x.durum]
                  : x.aktif
                    ? review
                      ? "Onaylı"
                      : "Aktif"
                    : review
                      ? "Bekliyor"
                      : "Taslak"}
              </Tag>
            </span>
            <Btn className="ml-auto" onClick={() => edit(x)}>
              <Pencil size={14} />
              Düzenle
            </Btn>
          </div>
        ))}
      </div>
      {!visible.length && (
        <div className="mx-4 mb-4 rounded-xl border border-dashed border-slate-200 px-4 py-12 text-center text-sm text-slate-500">
          <Layers3 className="mx-auto mb-3 text-slate-400" />
          {data.length
            ? "Aramanıza uygun kayıt yok."
            : "Henüz kayıt yok. İlk kaydı yukarıdaki düğmeyle oluşturun."}
        </div>
      )}
      {last > 1 && (
        <div className="flex items-center justify-end gap-3 p-4 text-sm">
          <Btn disabled={p === 1} onClick={() => go(p - 1)}>
            Önceki
          </Btn>
          {p} / {last}
          <Btn disabled={p === last} onClick={() => go(p + 1)}>
            Sonraki
          </Btn>
        </div>
      )}
    </section>
  );
}
function Regions({ c, data, edit, refresh, active }) {
  const [q, search] = useState(""),
    [form, start] = useState(null),
    [err, msg] = useState(""),
    [busy, wait] = useState(false);
  const tree = regionOptions(c.bolgeler),
    byId = new Map(c.bolgeler.map((x) => [x.id, x]));
  async function save(del) {
    if (del && !confirm("Bölge silinsin mi?")) return;
    wait(true);
    msg("");
    try {
      if (del) await deleteBolge(form.id);
      else if (form.id) await updateBolge(form.id, form);
      else await createBolge(form);
      start(null);
      refresh("Bölge ağacı güncellendi.");
    } catch (e) {
      msg(error(e));
    } finally {
      wait(false);
    }
  }
  return (
    <aside className={card + " self-start"}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="flex items-center gap-2 font-semibold">
          <FolderTree size={18} />
          Bölge ağacı
        </h2>
        <Btn
          disabled={!!active}
          onClick={() => {
            start({ ad: "", parentBolgeId: null });
            msg("");
          }}
        >
          <Plus size={15} />
          Bölge
        </Btn>
      </div>
      {form && (
        <div className={muted}>
          <Field
            f={form}
            set={(x) => start({ ...form, ...x })}
            t="Bölge adı"
            k="ad"
          />
          <Field
            f={form}
            set={(x) => start({ ...form, ...x })}
            t="Üst bölge"
            k="parentBolgeId"
            num
            options={{
              "": "Ana bölge",
              ...Object.fromEntries(
                tree.filter((x) => x.id !== form.id).map((x) => [x.id, x.ad]),
              ),
            }}
          />
          <Notice bad>{err}</Notice>
          <div className="flex flex-wrap gap-2">
            <Btn disabled={busy} onClick={() => save(false)}>
              Kaydet
            </Btn>
            <Btn onClick={() => start(null)}>Vazgeç</Btn>
            {form.id && (
              <Btn disabled={busy} onClick={() => save(true)}>
                Sil
              </Btn>
            )}
          </div>
        </div>
      )}
      <input
        className={input}
        placeholder="Bölge ara"
        value={q}
        onChange={(e) => search(e.target.value)}
      />
      <div className="space-y-1">
        {tree
          .filter((x) => find(x.ad, q))
          .map((x) => {
            const item = byId.get(x.id),
              page = data.find((y) => y.bolgeId === x.id);
            return (
              <div
                key={x.id}
                className={
                  "flex items-center gap-2 rounded-xl px-2 py-1.5 " +
                  (active === x.id
                    ? "bg-blue-50 text-blue-800"
                    : "hover:bg-slate-50 text-slate-700")
                }
              >
                <button
                  type="button"
                  disabled={!!form}
                  className="min-w-0 flex-1 text-left text-sm font-semibold"
                  style={{
                    paddingLeft: Math.min(
                      40,
                      (x.ad.split(" / ").length - 1) * 14,
                    ),
                  }}
                  onClick={() =>
                    edit(
                      page || {
                        bolgeId: x.id,
                        ad: item.ad + " Kiralık Villalar",
                      },
                    )
                  }
                >
                  <span className="flex items-center gap-1.5">
                    <ChevronRight size={14} />
                    {item.ad}
                  </span>
                  <span className="ml-5 text-xs font-normal text-slate-500">
                    {page?.aktif ? "Aktif" : page ? "Taslak" : "Sayfa ekle"}
                  </span>
                </button>
                <button
                  type="button"
                  title="Ağaçta düzenle"
                  className="p-2 disabled:opacity-40"
                  disabled={!!active}
                  onClick={() => {
                    msg("");
                    start(item);
                  }}
                >
                  <Pencil size={15} />
                </button>
              </div>
            );
          })}
      </div>
      <p className={note}>
        Bölge adına tıklayarak site sayfasını açın. Kalem simgesiyle bölge
        ağacını düzenleyin.
      </p>
    </aside>
  );
}

export default function WebPanel({ tur }) {
  const region = tur === "bolge",
    faq = tur === "sss",
    single = ["menu", "anasayfa", "ayar", "seo"].includes(tur);
  const [state, update] = useState(null),
    [tick, bump] = useState(0),
    [form, put] = useState(null),
    [dirty, mark] = useState(false),
    [err, msg] = useState(""),
    [notice, tell] = useState(""),
    [busy, wait] = useState(false),
    [pending, count] = useState(0);
  const loading = !faq && !state;
  useEffect(() => {
    if (faq) return;
    let dead = false;
    Promise.all([api.get("/web/katalog"), api.get("/web/" + tur)])
      .then(([{ data: c }, { data: r }]) => {
        if (dead) return;
        const live = new Set(c.villalar.map((x) => x.id));
        for (const x of r.data) {
          x.uyeler = x.uyeler.filter((u) => live.has(u.id));
          x.parcalar.forEach((p) => {
            p.villalar = p.villalar.filter((id) => live.has(id));
          });
        }
        update({ c, ...r });
        if (single) put(initial(tur, c, r.data[0]));
      })
      .catch((e) => {
        if (!dead) msg(error(e));
      });
    return () => {
      dead = true;
    };
  }, [tick, tur, single, faq]);
  useEffect(() => {
    if (!dirty) return;
    function guard(e) {
      e.preventDefault();
      e.returnValue = "";
    }
    window.addEventListener("beforeunload", guard);
    return () => window.removeEventListener("beforeunload", guard);
  }, [dirty]);
  function leave() {
    return (
      !busy &&
      !pending &&
      (!dirty || confirm("Kaydedilmemiş değişiklikler silinsin mi?"))
    );
  }
  function refresh(text = "") {
    update(null);
    mark(false);
    put(null);
    msg("");
    tell(text);
    bump((x) => x + 1);
  }
  function edit(x) {
    if (!leave()) return;
    put(x ? initial(tur, state.c, x) : null);
    mark(false);
    msg("");
    tell("");
    if (region && x && window.innerWidth < 1280)
      requestAnimationFrame(() =>
        document
          .getElementById("web-editor")
          ?.scrollIntoView({ behavior: "smooth" }),
      );
    else window.scrollTo({ top: 0, behavior: "smooth" });
  }
  async function save(del = false) {
    if (busy || pending) return;
    if (
      del &&
      !confirm(
        (region ? "Bölge ağacı korunur. " : "") +
          form.ad +
          " kaydı kaldırılsın mı?",
      )
    )
      return;
    wait(true);
    msg("");
    tell("");
    try {
      if (del)
        await api.delete("/web/" + tur + "/" + form.id, {
          params: { surum: form.surum },
        });
      else await api.post("/web/" + tur, form, { timeout: 30000 });
      refresh(del ? "Kayıt kaldırıldı." : "Değişiklikler kaydedildi.");
    } catch (e) {
      msg(error(e));
    } finally {
      wait(false);
    }
  }
  const a = {
    f: form,
    set: (x) => {
      put((old) => ({ ...old, ...x }));
      mark(true);
      tell("");
    },
    tur,
  };
  const actions = (
    <div className="flex flex-wrap items-center gap-2">
      {!single && (
        <Btn disabled={busy || !!pending} onClick={() => edit(null)}>
          <ArrowLeft size={15} />
          Geri
        </Btn>
      )}
      {!single && form?.id > 0 && !form?.sabit && (
        <Btn
          className="text-rose-700"
          disabled={busy || !!pending}
          onClick={() => save(true)}
        >
          <Trash2 size={15} />
          {region ? "Sayfayı kaldır" : "Sil"}
        </Btn>
      )}
      <button
        type="button"
        className={primary}
        disabled={busy || !!pending}
        onClick={() => save()}
      >
        <Save size={16} />
        {busy ? "Kaydediliyor…" : pending ? "Yükleniyor…" : "Kaydet"}
      </button>
    </div>
  );
  return (
    <main className="min-w-0 space-y-5">
      <PageBanner
        title={titles[tur]}
        eyebrow="Web Sitesi Yönetimi"
        icon={region ? MapPin : tur === "kategori" ? Layers3 : Globe2}
        description={descriptions[tur]}
      >
        {!faq && (
          <RefreshAction
            disabled={busy || !!pending}
            onClick={() => {
              if (leave()) refresh();
            }}
          />
        )}
        {!single && !region && !faq && state && !form && (
          <BannerAction onClick={() => edit({})}>
            {types[tur]} ekle
          </BannerAction>
        )}
      </PageBanner>
      <Notice>{notice}</Notice>
      <Notice bad>{err}</Notice>
      {faq && <SikcaSorulanSorular />}
      {loading && !err && (
        <Loader2 className="mx-auto animate-spin text-blue-600" />
      )}
      {state && (
        <Catalog.Provider
          value={{ ...state.c, upload: (n) => count((x) => x + n) }}
        >
          <div
            className={
              region
                ? "grid min-w-0 items-start gap-5 xl:grid-cols-[320px_minmax(0,1fr)]"
                : "min-w-0"
            }
          >
            {region && (
              <Regions
                {...state}
                edit={edit}
                active={form?.bolgeId}
                refresh={refresh}
              />
            )}
            {!form &&
              !single &&
              (region ? (
                <div className={card}>
                  <h2 className={title}>Bölge sayfaları</h2>
                  <p className={note}>
                    {state.data.length} sayfa · {state.c.bolgeler.length} bölge.
                    Listeleme sayfasını düzenlemek için ağaçtan bir bölge seçin.
                  </p>
                </div>
              ) : (
                <Records tur={tur} {...state} edit={edit} />
              ))}
            {form && (
              <section
                id="web-editor"
                key={form.bolgeId ?? form.id ?? form.sabit ?? tur}
                className={card + " scroll-mt-24"}
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <h2 className="min-w-0 break-words font-semibold text-slate-900">
                    {single ? titles[tur] : form.ad || "Yeni kayıt"}
                    {dirty && (
                      <span className="ml-2 text-xs font-normal text-amber-700">
                        Kaydedilmedi
                      </span>
                    )}
                  </h2>
                  {actions}
                </div>
                <fieldset
                  disabled={busy || pending > 0}
                  className="min-w-0 space-y-5"
                >
                  {["menu", "anasayfa"].includes(tur) ? (
                    <Builder {...a} />
                  ) : ["ayar", "seo"].includes(tur) ? (
                    <Settings {...a} />
                  ) : ["talep", "yorum"].includes(tur) ? (
                    <Contact {...a} />
                  ) : (
                    <PageFields {...a} />
                  )}
                </fieldset>
                {dirty && (
                  <div className="flex flex-wrap justify-end gap-3 border-t border-slate-100 pt-4">
                    {err && <Notice bad>{err}</Notice>}
                    {actions}
                  </div>
                )}
              </section>
            )}
          </div>
        </Catalog.Provider>
      )}
    </main>
  );
}
