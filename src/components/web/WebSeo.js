"use client";
import { useState, useEffect, useContext } from "react";
import { Sparkles, ArrowRight } from "lucide-react";
import {
  labels,
  Advanced,
  SearchPreview,
  locationFor,
  Field,
  TextList,
} from "@/components/seo/SeoEditor";
import { input, note, primary } from "@/components/tanim/common";
import api from "@/app/lib/apiClient";
import RichTextEditor from "@/components/ayarlar/richTextEditor";
import {
  Btn,
  Notice,
  Tabs,
  Upload,
  Field as F,
  Catalog,
  muted,
  grid,
  error,
  Tag,
} from "./ui";

export function WebSeo({ tur, f, set }) {
  const [tab, show] = useState("ara"),
    [draft, put] = useState(null),
    [waiting, wait] = useState(false),
    [err, msg] = useState("");
  const c = useContext(Catalog);
  const s = f.seo,
    change = (x) => set({ seo: { ...s, ...x } }),
    home = tur === "seo";
  const name = home ? c.site?.ad || c.isletme?.isletmeAdi || "Ana sayfa" : f.ad;
  const loc = locationFor(name, s, {
    brand: {
      isletmeAdi: c.site?.ad || c.isletme?.isletmeAdi,
      webSitesi: c.site?.ayar.domain || c.isletme?.webSitesi,
    },
  });
  if (home) {
    loc.slug = "";
    loc.link = loc.host + "/";
  }
  const attrs = { data: s, change };
  async function suggest() {
    msg("");
    wait(true);
    try {
      const res = await api.post("/web/seo-oneri/" + tur, f, {
        timeout: 125000,
      });
      put(res.data);
    } catch (e) {
      msg(error(e));
    } finally {
      wait(false);
    }
  }
  function apply(empty) {
    change(
      Object.fromEntries(
        Object.keys(labels)
          .filter((k) => !empty || !s[k]?.trim())
          .map((k) => [k, draft[k]]),
      ),
    );
    put(null);
  }
  return (
    <div className="space-y-5">
      <Tabs
        data={{
          ara: "Arama görünümü",
          sosyal: "Sosyal paylaşım",
          ileri: "Gelişmiş",
          ...(!home ? { ai: "Yapay zekâ" } : {}),
        }}
        value={tab}
        set={show}
      />
      {tab === "ara" && (
        <>
          <SearchPreview loc={loc} name={name} data={s} />
          <div className={grid}>
            <Field {...attrs} id="baslik" goal="50–60" />
            <Field {...attrs} id="h1" />
            <Field
              {...attrs}
              id="aciklama"
              limit={500}
              lines={4}
              goal="140–160"
            />
            <Field {...attrs} id="ozet" limit={700} lines={4} />
            <Field {...attrs} id="odak" limit={100} />
            <Field {...attrs} id="kelimeler" limit={1200} />
          </div>
          <h3 className="text-sm font-semibold">SEO içeriği</h3>
          <RichTextEditor
            value={s.icerik}
            onChange={(icerik) => change({ icerik })}
          />
        </>
      )}
      {tab === "sosyal" && (
        <>
          <Field {...attrs} id="ogBaslik" />
          <Field {...attrs} id="ogAciklama" limit={500} lines={3} />
          <F
            f={s}
            set={change}
            t="Kart biçimi"
            k="twitterCard"
            options={{ summary_large_image: "Büyük görsel", summary: "Özet" }}
          />
          <Upload
            t="Sosyal paylaşım görseli"
            value={f.paylasim}
            onChange={(paylasim) => set({ paylasim })}
          />
          <p className={note}>
            Boş bırakırsanız sayfa kapağı, ardından sitenin paylaşım görseli
            kullanılır.
          </p>
        </>
      )}
      {tab === "ileri" && <Advanced s={s} loc={loc} change={change} />}
      {tab === "ai" && (
        <div className={muted}>
          <p className="text-sm text-slate-700">
            Başlık, açıklama, rehber ve seçilen filtrelerden Türkçe SEO metni
            hazırlar. Öneri mevcut yapay zekâ bütçesini kullanır. URL ve yayın
            ayarları korunur.
          </p>
          <button
            type="button"
            className={primary}
            onClick={suggest}
            disabled={!f.ad || waiting}
          >
            <Sparkles size={17} />
            {waiting ? "Hazırlanıyor…" : "SEO önerisi oluştur"}
          </button>
          <Notice bad>{err}</Notice>
          {draft && (
            <>
              <TextList data={draft} />
              <div className="flex flex-wrap gap-2">
                <Btn onClick={() => apply(true)}>Boş alanları doldur</Btn>
                <Btn onClick={() => apply(false)}>Tüm metinleri değiştir</Btn>
                <Btn onClick={() => put(null)}>Vazgeç</Btn>
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
}

export function Redirects() {
  const c = useContext(Catalog),
    [data, save] = useState([]),
    [form, put] = useState({ slug: "", hedef: "" }),
    [q, search] = useState(""),
    [err, msg] = useState(""),
    [busy, wait] = useState(false);
  const links = [
    ...c.villalar.filter((x) => x.slug).map((x) => ({ ...x, tur: "villa" })),
    ...c.sayfalar,
  ];
  const targets = new Map(
    links.map((x) => [(x.tur === "villa" ? "v" : "w") + x.id, x]),
  );
  const rows = data
    .map((x) => ({
      ...x,
      to: targets.get(x.webId ? "w" + x.webId : "v" + x.emlakId),
    }))
    .filter(
      (x) =>
        x.to &&
        x.slug !== x.to.slug &&
        (x.slug + " " + x.to.slug).includes(q.trim()),
    );
  useEffect(() => {
    let dead = false;
    api
      .get("/web/adresler")
      .then((r) => {
        if (!dead) save(r.data);
      })
      .catch((e) => msg(error(e)));
    return () => {
      dead = true;
    };
  }, []);
  async function update(slug) {
    wait(true);
    msg("");
    try {
      if (slug) await api.delete("/web/yonlendir/" + slug);
      else await api.post("/web/yonlendir", form);
      save((await api.get("/web/adresler")).data);
      put({ slug: "", hedef: "" });
    } catch (e) {
      msg(error(e));
    } finally {
      wait(false);
    }
  }
  return (
    <div className="space-y-4">
      <p className={note}>
        Eski adresler otomatik korunur. Tek segmentli bir kaynak girin. Hedefin
        adresi değişse de bağlantı aynı kayda gider. 301 yanıtlarını müşteri
        sitesi devreye girdiğinde kullanabilirsiniz.
      </p>
      <div className={grid}>
        <F
          t="Eski adres"
          f={form}
          set={(x) => put({ ...form, ...x })}
          k="slug"
          placeholder="eski-villa-adi"
          maxLength={160}
        />
        <F
          t="Hedef sayfa"
          f={form}
          set={(x) => put({ ...form, ...x })}
          k="hedef"
          options={{
            "": "Seçin",
            ...Object.fromEntries(
              links.map((x) => [x.slug, x.ad + " · /" + x.slug]),
            ),
          }}
        />
      </div>
      <Btn
        disabled={busy || !form.slug || !form.hedef}
        onClick={() => update()}
      >
        Yönlendirme ekle
      </Btn>
      <Notice bad>{err}</Notice>
      <input
        className={input}
        placeholder="Kaynak veya hedef ara"
        value={q}
        onChange={(e) => search(e.target.value)}
      />
      {rows.map((x) => (
        <div
          key={x.slug}
          className="flex flex-wrap items-center gap-2 break-all border-b border-slate-100 pb-3 text-sm"
        >
          /{x.slug}
          <ArrowRight size={16} />/{x.to.slug}
          <Tag>{x.elle ? "Manuel" : "Geçmiş"}</Tag>
          {x.elle && (
            <Btn disabled={busy} onClick={() => update(x.slug)}>
              Kaldır
            </Btn>
          )}
        </div>
      ))}
      {!rows.length && <p className={note}>Yönlendirme bulunamadı.</p>}
    </div>
  );
}

export function Settings({ tur, f, set }) {
  const [tab, show] = useState("genel"),
    { isletme: b } = useContext(Catalog);
  const a = f.ayar,
    change = (x) => set({ ayar: { ...a, ...x } }),
    attrs = { f: a, set: change };
  const toggle = (k, t, def = false) => (
    <label className="flex items-center gap-2 text-sm">
      <input
        type="checkbox"
        className="size-4 accent-blue-600"
        checked={a[k] == null ? def : a[k] === "1"}
        onChange={(e) => change({ [k]: e.target.checked ? "1" : "0" })}
      />
      {t}
    </label>
  );
  if (tur === "seo")
    return (
      <>
        <Tabs
          data={{
            genel: "Ana sayfa SEO",
            izleme: "İndeks ve ölçüm",
            adres: "Yönlendirmeler",
          }}
          value={tab}
          set={show}
        />
        {tab === "genel" && <WebSeo tur={tur} f={f} set={set} />}
        {tab === "izleme" && (
          <>
            {toggle("indeks", "Sitenin dizine eklenmesine izin ver", true)}
            {toggle("harita", "Site haritası etkin", true)}
            <div className={grid}>
              {Object.entries({
                dogrulama: "Search Console doğrulama kodu",
                ga: "Google Analytics 4 · G-…",
                gtm: "Google Tag Manager · GTM-…",
                pixel: "Meta Pixel kimliği",
              }).map(([k, t]) => (
                <F key={k} {...attrs} k={k} t={t} />
              ))}
            </div>
            <p className={note}>
              Sadece kimlik girin. HTML veya script eklemeyin.
            </p>
          </>
        )}
        {tab === "adres" && <Redirects />}
      </>
    );
  return (
    <>
      <Tabs
        data={{
          genel: "Site kimliği",
          marka: "Görünüm",
          iletisim: "İletişim",
          yayin: "Yayın tercihleri",
        }}
        value={tab}
        set={show}
      />
      {tab === "genel" && (
        <div className={grid}>
          <F f={f} set={set} k="ad" t="Site adı" maxLength={180} />
          <F {...attrs} k="slogan" t="Slogan" />
          <F
            {...attrs}
            k="domain"
            t="Müşteri sitesi adresi"
            placeholder="https://www.ornek.com"
          />
          <F
            {...attrs}
            k="dil"
            t="Varsayılan dil"
            options={{
              tr: "Türkçe",
              en: "İngilizce",
              de: "Almanca",
              ru: "Rusça",
            }}
          />
          <F
            {...attrs}
            k="para"
            t="Para birimi"
            options={{
              TRY: "Türk lirası",
              EUR: "Euro",
              USD: "Dolar",
              GBP: "Sterlin",
            }}
          />
        </div>
      )}
      {tab === "marka" && (
        <>
          <div className={grid}>
            {Object.entries({
              logo: "Açık zeminde logo",
              koyuLogo: "Koyu zeminde logo",
              favicon: "Site simgesi",
            }).map(([k, t]) => (
              <Upload
                key={k}
                t={t}
                value={a[k]}
                onChange={(v) => change({ [k]: v })}
              />
            ))}
            <F
              {...attrs}
              t="Yazı tipi"
              k="font"
              options={{
                Inter: "Inter",
                Manrope: "Manrope",
                Poppins: "Poppins",
                Lato: "Lato",
              }}
            />
            {["anaRenk", "ikinciRenk"].map((k, i) => (
              <F
                {...attrs}
                key={k}
                t={i ? "İkinci renk" : "Ana renk"}
                k={k}
                type="color"
                style={{ height: 50 }}
              />
            ))}
          </div>
          <div
            className="flex flex-wrap items-center justify-between gap-4 rounded-xl p-6 font-bold text-white"
            style={{ backgroundColor: a.anaRenk }}
          >
            {f.ad}
            <span
              className="rounded-lg px-4 py-2"
              style={{ backgroundColor: a.ikinciRenk }}
            >
              Villaları keşfet
            </span>
          </div>
        </>
      )}
      {tab === "iletisim" && (
        <>
          <div className={muted}>
            <p className="text-sm font-semibold">
              İşletme bilgilerinden alınan iletişim
            </p>
            <p className="text-sm">
              {[
                b?.isletmeAdi,
                b?.telefon,
                b?.email,
                b?.adres,
                b?.tursabUyeligiVar && "TÜRSAB " + b.tursabBelgeNo,
              ]
                .filter(Boolean)
                .join(" · ") || "Henüz işletme bilgisi yok."}
            </p>
          </div>
          <div className={grid}>
            {Object.entries({
              whatsapp: "WhatsApp",
              instagram: "Instagram",
              facebook: "Facebook",
              youtube: "YouTube",
              x: "X",
              tiktok: "TikTok",
            }).map(([k, t]) => (
              <F
                key={k}
                {...attrs}
                k={k}
                t={t}
                placeholder={k === "whatsapp" ? "+90…" : "https://…"}
              />
            ))}
          </div>
        </>
      )}
      {tab === "yayin" && (
        <>
          {toggle("bakim", "Bakım modu")}
          {toggle("talep", "Rezervasyon talebi al", true)}
          {toggle("odeme", "Online ödeme seçeneğini göster")}
          <F {...attrs} k="bakimMetni" t="Bakım mesajı" lines={3} />
          <p className={note}>
            Bu tercihler müşteri sitesi için kaydedilir. Ödeme işlemi
            başlatılmaz.
          </p>
        </>
      )}
    </>
  );
}
