"use client";
import { useState, useRef } from "react";
import { useQueryClient } from "@tanstack/react-query";
import {
  PlugZap,
  Save,
  ShieldCheck,
  Settings2,
  Building2,
  Unplug,
} from "lucide-react";
import { write, explanation } from "@/app/services/fatura.service";
import {
  card,
  field,
  label,
  primary,
  secondary,
  danger,
  title,
  useInvoice,
  Loading,
  Message,
  Rows,
} from "./ui";

export default function NesSettings() {
  const query = useInvoice("/yonetim", undefined, { gcTime: 0, retry: false });
  const [success, setSuccess] = useState("");
  if (!query.data || query.isError) return <Loading query={query} />;
  return (
    <div className="space-y-4">
      <Message tone="ok">{success}</Message>
      <Settings key={query.data.surum} data={query.data} notify={setSuccess} />
    </div>
  );
}
const section = card + " space-y-4 p-5";
const heading = title + " flex items-center gap-2";
const empty = {};
function Settings({ data, notify }) {
  const client = useQueryClient();
  const [env, setEnv] = useState(data.ortam);
  const current = data.profiller.find((x) => x.ortam === env);
  const live = env === "Canli";
  const [p, setP] = useState(current.profil);
  const [active, setActive] = useState(data.aktif);
  const [monitor, setMonitor] = useState(data.durumTakibi);
  const [key, setKey] = useState("");
  const [catalog, setCatalog] = useState(empty);
  const [op, setOp] = useState("");
  const [error, setError] = useState("");
  const busy = useRef(false);
  const seller = p.satici;
  function update(k, value) {
    setP((old) => ({ ...old, [k]: value }));
  }
  function change(next) {
    if (
      next === env ||
      !window.confirm(
        "Kaydedilmemiş değişiklikler silinecek. Profil değiştirilsin mi?",
      )
    )
      return;
    setEnv(next);
    setActive(next === data.ortam && data.aktif);
    setP(data.profiller.find((x) => x.ortam === next).profil);
    setMonitor(data.durumTakibi);
    setCatalog(empty);
    setKey("");
    setError("");
    notify("");
  }
  async function run(mode) {
    if (busy.current) return;
    const test = mode === "test",
      remove = mode === "remove",
      enable = active && !remove;
    let onay = null;
    if (remove) {
      if (
        window.prompt(
          "Bu ortamın kayıtlı anahtarını silip bağlantıyı kapatmak için SIL yazın. NES portalındaki anahtar geçerli kalır.",
        ) !== "SIL"
      )
        return;
      onay = "SIL";
    } else if (!test && live) {
      if (
        window.prompt("Canlı ayarları kaydetmek için CANLI yazın.") !== "CANLI"
      )
        return;
      onay = "CANLI";
    } else if (
      !test &&
      data.ortam !== env &&
      !window.confirm(
        "Etkin ortam değişecek. Eski ortamın otomatik durum takibi duracak. Devam edilsin mi?",
      )
    )
      return;
    busy.current = true;
    setOp(mode);
    setError("");
    notify("");
    try {
      const body = {
        surum: data.surum,
        ortam: env,
        aktif: enable,
        durumTakibi: monitor,
        profil: p,
        apiKey: remove ? null : key.trim() || null,
        anahtariSil: remove,
        onay,
      };
      if (test) {
        const result = await write("/yonetim/kontrol", body);
        setCatalog(result);
        const choose = (list, old) =>
          list.includes(old) ? old : list.length === 1 ? list[0] : "";
        const clean = Object.fromEntries(
          Object.entries(result.satici).filter(([, v]) => v),
        );
        setP({
          ...p,
          satici: {
            ...(seller.kimlik === result.satici.kimlik ? seller : {}),
            ...clean,
          },
          gonderici: choose(result.gondericiler, p.gonderici),
          faturaSerisi: choose(result.faturaSerileri, p.faturaSerisi),
          arsivSerisi: choose(result.arsivSerileri, p.arsivSerisi),
        });
      } else {
        const next = await write("/yonetim", body, "put");
        if (next?.surum !== data.surum + 1)
          throw new Error("Kaydı doğrulamak için sayfayı yenileyin.");
        setKey("");
        client.removeQueries({
          predicate: (q) => q.queryKey[0] === "fatura" && !q.isActive(),
        });
        await client.invalidateQueries({ queryKey: ["fatura"] });
        notify(
          remove
            ? "Paneldeki anahtar silindi ve bağlantı kapatıldı."
            : "Ayarlar kaydedildi. Yeni istekler güncel ayarlarla çalışacak.",
        );
      }
    } catch (e) {
      setError(explanation(e));
    } finally {
      busy.current = false;
      setOp("");
    }
  }
  function text(k, name, max = 100) {
    return (
      <label className={label}>
        {name}
        <input
          className={field}
          value={seller[k] ?? ""}
          maxLength={max}
          onChange={(e) => {
            if (k === "kimlik") setCatalog(empty);
            update("satici", { ...seller, [k]: e.target.value });
          }}
        />
      </label>
    );
  }
  function choice(k, name, list) {
    const options = list ?? (p[k] ? [p[k]] : []);
    return (
      <label className={label}>
        {name}
        <select
          className={field}
          value={p[k] || ""}
          onChange={(e) => update(k, e.target.value)}
        >
          <option value="">
            {list ? "Seçin" : "Önce bağlantıyı test edin"}
          </option>
          {options.map((x) => (
            <option value={x} key={x}>
              {x}
            </option>
          ))}
        </select>
      </label>
    );
  }
  function toggle(name, value, set, disabled = false) {
    return (
      <label className="flex items-center justify-between gap-3 border-b border-slate-100 py-2 text-sm font-medium">
        {name}
        <input
          type="checkbox"
          className="size-5 accent-blue-600"
          disabled={disabled}
          checked={!!value}
          onChange={(e) => set(e.target.checked)}
        />
      </label>
    );
  }
  return (
    <fieldset
      disabled={!!op}
      className="grid min-w-0 items-start gap-4 xl:grid-cols-[minmax(0,1fr)_350px]"
    >
      <div className="min-w-0 space-y-4">
        <section className={section}>
          <h2 className={heading}>
            <PlugZap size={19} />
            NES bağlantısı
          </h2>
          <div className="flex gap-2">
            {["Test", "Canli"].map((v) => (
              <button
                type="button"
                key={v}
                aria-pressed={env === v}
                className={env === v ? primary : secondary}
                onClick={() => change(v)}
              >
                {v === "Test" ? "Test" : "Canlı"}
                {data.ortam === v ? " · Seçili ortam" : ""}
              </button>
            ))}
          </div>
          {env !== data.ortam && (
            <Message tone="warn">
              Bu profili kaydettiğinizde çalışma ortamı değişir. Diğer
              profildeki kayıtlar korunur.
            </Message>
          )}
          {live && (
            <Message tone="warn">
              Canlı profil ·{" "}
              {data.maliOnay
                ? "Sunucu mali onayı açık."
                : "Sunucu mali onayı kapalı. Gerçek gönderimler kilitli."}
            </Message>
          )}
          <label className={label}>
            API anahtarı
            <input
              type="password"
              autoComplete="new-password"
              className={field}
              maxLength={8192}
              placeholder={
                current.anahtarVar
                  ? "Kayıtlı · Değiştirmek için yeni anahtar girin"
                  : "Bearer olmadan girin"
              }
              value={key}
              onChange={(e) => {
                setKey(e.target.value);
                setCatalog(empty);
              }}
            />
          </label>
          <p className="text-xs leading-5 text-slate-500">
            Boş bırakırsanız kayıtlı anahtar korunur. Sorgu firma bilgilerini ve
            seçenekleri günceller. Kaydedene kadar değişiklikler uygulanmaz.
          </p>
          <button
            type="button"
            className={secondary}
            onClick={() => run("test")}
          >
            <ShieldCheck size={17} />
            {op === "test"
              ? "Kontrol ediliyor…"
              : "Bağlantıyı test et ve bilgileri getir"}
          </button>
          {catalog.satici && (
            <Message tone="ok">
              Bağlantı doğrulandı. Firma ve seri seçimlerini kontrol edin.
            </Message>
          )}
          <Message>{error}</Message>
        </section>
        <section className={section}>
          <h2 className={heading}>
            <Building2 size={19} />
            Satıcı bilgileri
          </h2>
          <div className="grid gap-4 sm:grid-cols-2">
            {text("kimlik", "VKN / TCKN", 11)}
            {text("vergiDairesi", "Vergi dairesi")}
            {seller.kimlik?.length === 11 ? (
              <>
                {text("ad", "Ad", 90)}
                {text("soyad", "Soyad", 90)}
              </>
            ) : (
              text("unvan", "Ünvan", 200)
            )}
            {text("eposta", "E-posta", 250)}
            {text("il", "İl")}
            {text("ilce", "İlçe")}
            <div className="sm:col-span-2">{text("adres", "Adres", 400)}</div>
          </div>
        </section>
        <section className={section}>
          <h2 className={heading}>
            <Settings2 size={18} />
            Belge ayarları
          </h2>
          <div className="grid gap-4 sm:grid-cols-2">
            {choice("faturaSerisi", "e-Fatura serisi", catalog.faturaSerileri)}
            {choice("arsivSerisi", "e-Arşiv serisi", catalog.arsivSerileri)}
            {choice("gonderici", "Gönderici etiketi", catalog.gondericiler)}
            <label className={label}>
              KDV oranı
              <select
                className={field}
                value={p.kdv}
                onChange={(e) => update("kdv", Number(e.target.value))}
              >
                <option value={20}>%20</option>
                <option value={10}>%10</option>
              </select>
            </label>
          </div>
        </section>
      </div>
      <aside className={section + " xl:sticky xl:top-24"}>
        <h2 className={heading}>İşlem izinleri</h2>
        {toggle("Entegrasyon aktif", active, setActive)}
        {toggle("Otomatik durum takibi", monitor, setMonitor)}
        {toggle("Gelen faturaları göster", p.gelenAktif, (v) =>
          update("gelenAktif", v),
        )}
        {toggle(
          "Gönderim ve yanıt izni",
          p.gonderimAcik,
          (v) => update("gonderimAcik", v),
          !active || (live && !data.maliOnay && !p.gonderimAcik),
        )}
        {!active && (
          <Message tone="info">
            Kapalı kaydederseniz gönderim durur. Satıcı, seri ve anahtar
            değişiklikleri uygulanmaz. Kayıtlı bilgiler korunur.
          </Message>
        )}
        <Rows
          values={[
            [
              "Ayar kaynağı",
              data.surum ? "Veritabanı" : "Sunucu · İlk kayıt bekliyor",
            ],
            [
              "Son kayıt",
              data.surum
                ? new Date(
                    data.degisimUtc.replace(/Z$/, "") + "Z",
                  ).toLocaleString("tr-TR")
                : "—",
            ],
            ["Yönetici ID", data.degistiren || "—"],
            [
              "Son doğrulama",
              current.sonKontrolUtc
                ? new Date(
                    current.sonKontrolUtc.replace(/Z$/, "") + "Z",
                  ).toLocaleString("tr-TR")
                : "—",
            ],
          ]}
        />
        <button
          type="button"
          className={primary + " w-full"}
          onClick={() => run("save")}
        >
          <Save size={17} />
          {op === "save" ? "Kaydediliyor…" : "Ayarları kaydet"}
        </button>
        {env === data.ortam && current.anahtarVar && (
          <button
            type="button"
            className={danger + " w-full"}
            onClick={() => run("remove")}
          >
            <Unplug size={16} />
            Bağlantıyı kes ve anahtarı sil
          </button>
        )}
        {error && <p className="text-sm text-red-700">{error}</p>}
      </aside>
    </fieldset>
  );
}
