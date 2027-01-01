"use client";
import { useState, useContext } from "react";
import { Plus } from "lucide-react";
import { defaults, slugify } from "@/components/seo/SeoEditor";
import { icons, Icon, note } from "@/components/tanim/common";
import RichTextEditor from "@/components/ayarlar/richTextEditor";
import MapPicker from "@/components/tanim/MapPicker";
import { Membership, Filters } from "./Membership";
import { WebSeo } from "./WebSeo";
import {
  Toggle,
  Field,
  Upload,
  Btn,
  Order,
  Catalog,
  Tabs,
  grid,
  muted,
  durumlar,
  title,
} from "./ui";

export function initial(tur, c, data = {}) {
  return {
    ad: tur === "ayar" ? c.isletme?.isletmeAdi || "" : "",
    sira: 0,
    aktif: false,
    menu: false,
    anasayfa: false,
    ikon: "House",
    kapak: "",
    paylasim: "",
    galeri: [],
    ozet: "",
    icerik: "",
    zoom: 12,
    sorular: [],
    uyeler: [],
    parcalar: [],
    puan: 5,
    durum: "yeni",
    ...data,
    seo: { ...defaults, ...data.seo },
    filtre: {
      mod: "karma",
      bolgeler: [],
      kategoriler: [],
      ozellikler: [],
      altBolgeler: true,
      tumu: false,
      durum: "izinli",
      havuz: "",
      ...data.filtre,
    },
    ayar:
      tur === "ayar"
        ? {
            anaRenk: "#1f2a44",
            ikinciRenk: "#5fb3b3",
            dil: "tr",
            para: "TRY",
            font: "Inter",
            talep: "1",
            bakim: "0",
            odeme: "0",
            ...data.ayar,
          }
        : tur === "seo"
          ? { indeks: "1", harita: "1", ...data.ayar }
          : {},
  };
}

function Questions({ f, set }) {
  const patch = (i, x) =>
    set({ sorular: f.sorular.map((s, j) => (i === j ? { ...s, ...x } : s)) });
  return (
    <>
      {f.sorular.map((s, i) => (
        <div className={muted} key={i}>
          <div className="flex items-center justify-between">
            <span className={title}>Soru {i + 1}</span>
            <Order list={f.sorular} i={i} set={(sorular) => set({ sorular })} />
          </div>
          <Field
            k="soru"
            t="Soru"
            f={s}
            set={(x) => patch(i, x)}
            maxLength={250}
          />
          <Field
            k="cevap"
            t="Cevap"
            f={s}
            set={(x) => patch(i, x)}
            lines={3}
            maxLength={4000}
          />
        </div>
      ))}
      <Btn
        onClick={() =>
          set({ sorular: [...f.sorular, { soru: "", cevap: "" }] })
        }
      >
        <Plus size={16} />
        Soru ekle
      </Btn>
    </>
  );
}
export function Contact({ tur, f, set }) {
  let c = useContext(Catalog),
    a = { f, set },
    review = tur === "yorum";
  return (
    <>
      <div className={grid}>
        <Field
          {...a}
          k="ad"
          t={review ? "Görünen ad" : "Ad soyad"}
          maxLength={180}
        />
        <Field
          {...a}
          k="villa"
          t="Villa"
          num
          options={{
            "": "Seçin",
            ...Object.fromEntries(c.villalar.map((x) => [x.id, x.ad])),
          }}
        />
        <Field
          {...a}
          k="tarih"
          t="Tarih"
          type="date"
          set={(x) => set({ tarih: x.tarih || null })}
        />
        {review ? (
          <Field
            {...a}
            k="puan"
            t="Puan"
            num
            options={{ 1: "★", 2: "★★", 3: "★★★", 4: "★★★★", 5: "★★★★★" }}
          />
        ) : (
          <>
            <Field {...a} k="durum" t="Durum" options={durumlar} />
            <Field {...a} k="telefon" t="Telefon" maxLength={80} />
            <Field {...a} k="email" t="E-posta" maxLength={254} />
          </>
        )}
      </div>
      <Field
        {...a}
        k="ozet"
        t={review ? "Yorum" : "Mesaj"}
        lines={4}
        maxLength={700}
      />
      {!review && (
        <Field {...a} k="not" t="Ekip notu" lines={4} maxLength={4000} />
      )}
      {review && (
        <Toggle checked={f.aktif} onChange={(aktif) => set({ aktif })}>
          Yayını onayla
        </Toggle>
      )}
    </>
  );
}

export default function PageFields({ f, set, tur }) {
  const [tab, show] = useState("base"),
    a = { f, set, tur };
  const group = tur === "bolge",
    cat = tur === "kategori",
    blog = tur === "blog",
    listing = tur === "liste";
  const tabs = {
    base: "Genel",
    body: group ? "Bölge rehberi" : "İçerik",
    ...(cat || group || listing ? { villas: "Villalar" } : {}),
    ...(blog ? { related: "İlişkiler" } : {}),
    ...(group ? { geo: "Konum ve galeri" } : {}),
    faq: "SSS",
    seo: "SEO ve arama",
  };
  return (
    <>
      <Tabs data={tabs} set={show} value={tab} />
      {tab === "base" && (
        <>
          <div className={grid}>
            <Field
              {...a}
              k="ad"
              t={
                cat
                  ? "Kategori adı"
                  : group
                    ? "Bölge sayfası başlığı"
                    : "Başlık"
              }
              maxLength={180}
            />
            <Field
              f={f.seo}
              set={(x) => set({ seo: { ...f.seo, ...x } })}
              k="slug"
              t="URL adresi"
              disabled={!!f.sabit}
              placeholder={slugify(f.ad) || "otomatik"}
              onBlur={() =>
                set({ seo: { ...f.seo, slug: slugify(f.seo.slug) } })
              }
              maxLength={160}
            />
          </div>
          <p className={note}>
            {f.sabit
              ? "Sabit sayfanın adresi korunur."
              : "Boş bırakırsanız adres başlıktan üretilir. Adresi değiştirirseniz eski adres korunur."}
          </p>
          <Field {...a} k="ozet" t="Kısa açıklama" lines={3} maxLength={700} />
          <div className={grid}>
            <Upload value={f.kapak} onChange={(kapak) => set({ kapak })} />
            <div className="space-y-3">
              <Field
                {...a}
                k="sira"
                t="Sıra"
                num
                set={(x) => set({ sira: x.sira ?? 0 })}
              />
              {blog && (
                <Field
                  {...a}
                  k="tarih"
                  t="Yazı tarihi"
                  type="date"
                  set={(x) => set({ tarih: x.tarih || null })}
                />
              )}
              <Toggle checked={f.aktif} onChange={(aktif) => set({ aktif })}>
                Aktif
              </Toggle>
              {(cat || group || listing) && (
                <Toggle
                  checked={f.anasayfa}
                  onChange={(anasayfa) => set({ anasayfa })}
                >
                  Ana sayfada göster
                </Toggle>
              )}
              <Toggle checked={f.menu} onChange={(menu) => set({ menu })}>
                Menüde öne çıkar
              </Toggle>
            </div>
          </div>
          {cat && (
            <div className={muted}>
              <p className={title}>Kategori simgesi</p>
              <div className="flex flex-wrap gap-1.5">
                {Object.keys(icons).map((k) => (
                  <button
                    key={k}
                    title={k}
                    type="button"
                    aria-pressed={k === f.ikon}
                    onClick={() => set({ ikon: k })}
                    className={
                      "rounded-lg p-2 " +
                      (k === f.ikon
                        ? "bg-blue-600 text-white"
                        : "bg-white text-slate-600 hover:bg-blue-50")
                    }
                  >
                    <Icon name={k} />
                  </button>
                ))}
              </div>
            </div>
          )}
        </>
      )}
      {tab === "body" && (
        <>
          <h3 className={title}>
            {group ? "Bölge tanıtımı" : "Sayfa içeriği"}
          </h3>
          <RichTextEditor
            value={f.icerik}
            onChange={(icerik) => set({ icerik })}
          />
          {group &&
            Object.entries({
              ulasim: "Nasıl gidilir?",
              plaj: "Plajlar",
              gezi: "Gezilecek yerler",
            }).map(([k, t]) => (
              <Field key={k} {...a} k={k} t={t} lines={4} maxLength={4000} />
            ))}
        </>
      )}
      {tab === "geo" && (
        <>
          <div className={grid}>
            <Field {...a} k="lat" t="Enlem" num step="any" />
            <Field {...a} k="lng" t="Boylam" num step="any" />
          </div>
          <MapPicker
            lat={f.lat ?? ""}
            lng={f.lng ?? ""}
            pick={(x) => set({ lat: x.latitude, lng: x.longitude })}
          />
          <Field
            {...a}
            k="zoom"
            t="Sitedeki yakınlaştırma düzeyi"
            min={1}
            max={19}
            num
          />
          <Upload
            t="Bölge galerisi"
            value={f.galeri}
            multi
            onChange={(galeri) => set({ galeri })}
          />
        </>
      )}
      {tab === "villas" && <Membership {...a} />}
      {tab === "related" && <Filters {...a} />}
      {tab === "faq" && <Questions {...a} />}
      {tab === "seo" && <WebSeo {...a} />}
    </>
  );
}
