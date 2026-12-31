"use client";

import { Suspense, useRef, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import AiCosts from "@/components/ai-satis/AiCosts";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  Bot,
  Cloud,
  Cpu,
  KeyRound,
  SlidersHorizontal,
  Save,
  ShieldCheck,
  Settings2,
  Search,
  Trash2,
  X,
  Check,
  PlugZap,
  MessagesSquare,
  RotateCcw,
  ArrowUpRight,
  Sparkles,
  Loader2,
  ChartNoAxesCombined,
} from "lucide-react";
import { useAuth } from "@/app/components/auth-guard";
import api from "@/app/lib/apiClient";
import PageBanner, { BannerAction } from "@/components/common/PageBanner";
import { SectionTabs, Notice } from "@/components/common/Controls";
import {
  panel,
  primary,
  secondary,
  field,
  Heading,
  Switch,
  Busy,
  ErrorBox,
  stamp,
} from "@/components/ai-satis/ui";

const url = "/yapay-zeka";
const tabs = [
  { id: "openai", label: "OpenAI bağlantısı", Icon: Cpu },
  { id: "villa", label: "Villa Ekleme Asistanı", Icon: Sparkles },
  { id: "satis", label: "AI Satış Asistanı", Icon: Bot },
  { id: "maliyet", label: "Kullanım ve Maliyet", Icon: ChartNoAxesCombined },
];
const card = panel + " space-y-4 p-5";
const hint = "text-xs leading-5 text-slate-500";
const label = "grid min-w-0 gap-1.5 text-sm font-medium text-slate-700";
const grid = "grid gap-4 sm:grid-cols-2";
const limits = [
  ["karakter", "Takvim karakter sınırı", 60000, 600000],
  ["zaman", "Tarayıcı süresi (sn)", 20, 180],
  ["veri", "Veri sınırı (MiB)", 16, 256],
  ["deneme", "OpenAI deneme sayısı", 1, 4],
];
const channel = (k) => (k.startsWith("wa:") ? "WhatsApp" : "Instagram");
function problem(e) {
  const r = e.response;
  if (r?.status === 403)
    return "Bu sayfaya erişim için Admin hesabınızın ID’si sunucudaki YapayZeka__YoneticiId ile eşleşmeli.";
  if (r?.data?.errors)
    return "Form alanlarını kontrol edin. Model kimliği ve sayısal sınırlar geçerli olmalı.";
  return (
    r?.data?.message ||
    "İstek tamamlanamadı. Kaydı doğrulamak için sayfayı yenileyin."
  );
}
function Chats({ value, onChange }) {
  const [q, setQ] = useState("");
  const [term, setTerm] = useState("");
  const list = useQuery({
    queryKey: ["yapay-zeka-sohbet", term],
    queryFn: async ({ signal }) =>
      (await api.get(url + "/sohbetler", { params: { q: term }, signal })).data,
    retry: false,
    gcTime: 0,
  });
  const toggle = (k) =>
    onChange(value.includes(k) ? value.filter((x) => x !== k) : [...value, k]);
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-2">
        {value.map((k) => (
          <button
            key={k}
            type="button"
            className="flex max-w-full items-center gap-2 rounded-lg bg-teal-50 px-2 py-1 text-xs font-semibold text-teal-800"
            onClick={() => toggle(k)}
          >
            <span className="truncate">
              {channel(k)} · {list.data?.find((x) => x.key === k)?.ad || k}
            </span>
            <X size={14} aria-label="Kaldır" />
          </button>
        ))}
      </div>
      <form
        className="flex gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          setTerm(q.trim());
        }}
      >
        <input
          className={field + " min-w-0"}
          aria-label="Sohbet ara"
          value={q}
          maxLength={80}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Ad, WhatsApp numarası veya Instagram kullanıcı adı"
        />
        <button className={secondary}>
          <Search size={16} />
          Ara
        </button>
      </form>
      <p className={hint}>
        Her kanaldan en son 20 eşleşme gösterilir. Seçilen sohbet sayısı{" "}
        {value.length} / 500.
      </p>
      {list.isPending ? (
        <Busy />
      ) : list.error ? (
        <ErrorBox error={problem(list.error)} />
      ) : (
        <div className="max-h-64 divide-y divide-slate-100 overflow-auto rounded-xl border border-slate-200">
          {!list.data.length && (
            <p className="p-3 text-sm">Aktif hesaplarda eşleşme bulunamadı.</p>
          )}
          {list.data.map((x) => (
            <button
              key={x.key}
              type="button"
              aria-pressed={value.includes(x.key)}
              onClick={() => toggle(x.key)}
              disabled={value.length >= 500 && !value.includes(x.key)}
              className="flex w-full items-center gap-3 px-3 py-2.5 text-left text-sm hover:bg-slate-50"
            >
              <span className="min-w-0 flex-1 truncate">{x.ad}</span>
              <span className={hint}>
                {channel(x.key)} · {x.key}
              </span>
              <span className="grid size-5 place-items-center rounded border border-slate-200 text-teal-700">
                {value.includes(x.key) && <Check size={16} />}
              </span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
function Secret({ name, saved, value, change, remove, onRemove }) {
  return (
    <div className="space-y-2">
      <label className={label}>
        {name} API anahtarı
        <input
          className={field}
          type="password"
          autoComplete="new-password"
          maxLength={2048}
          disabled={remove}
          value={value}
          onChange={(e) => change(e.target.value)}
          placeholder={
            remove
              ? "Kaydettiğinizde silinecek"
              : saved
                ? "Kayıtlı · Korumak için boş bırakın"
                : "API anahtarını girin"
          }
        />
      </label>
      {saved && (
        <button
          type="button"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-rose-700"
          onClick={() => onRemove(!remove)}
        >
          {remove ? (
            <>
              <RotateCcw size={14} />
              Silmeyi geri al
            </>
          ) : (
            <>
              <Trash2 size={14} />
              Kayıtlı anahtarı kaldır
            </>
          )}
        </button>
      )}
    </div>
  );
}
function Editor({ data, afterSave, tab, notify }) {
  const client = useQueryClient();
  const [p, setP] = useState(data.tercih);
  const [keys, setKeys] = useState({
    openAiKey: "",
    driveKey: "",
    openAiSil: false,
    driveSil: false,
  });
  const [folder, setFolder] = useState("");
  const [error, setError] = useState("");
  const [op, setOp] = useState("");
  const busy = useRef(false);
  const dirty =
    Object.values(keys).some(Boolean) ||
    JSON.stringify(p) !== JSON.stringify(data.tercih);
  function reset() {
    notify("");
    setError("");
  }
  function update(changes) {
    reset();
    setP((prev) => ({ ...prev, ...changes }));
  }
  function secret(id, title) {
    const key = id + "Key",
      sil = id + "Sil";
    return (
      <Secret
        name={title}
        saved={data[id + "Var"]}
        value={keys[key]}
        change={(v) => {
          reset();
          setKeys({ ...keys, [key]: v });
        }}
        remove={keys[sil]}
        onRemove={(v) => {
          reset();
          setKeys({ ...keys, [sil]: v, [key]: "" });
          if (v && id === "openAi") update({ aktif: false, canli: false });
        }}
      />
    );
  }
  function input(k, name, placeholder, limit = 128) {
    return (
      <label className={label}>
        {name}
        <input
          value={p[k] ?? ""}
          maxLength={limit}
          autoComplete="off"
          className={field}
          placeholder={placeholder}
          onChange={(e) => update({ [k]: e.target.value })}
        />
      </label>
    );
  }
  function number([k, name, min, max]) {
    return (
      <label className={label}>
        {name}
        <input
          className={field}
          type="number"
          min={min}
          max={max}
          value={p[k]}
          onChange={(e) =>
            update({ [k]: e.target.value === "" ? "" : Number(e.target.value) })
          }
        />
        <span className={hint}>
          {min.toLocaleString("tr-TR")} – {max.toLocaleString("tr-TR")}
        </span>
      </label>
    );
  }
  async function run(mode) {
    if (busy.current) return;
    reset();
    const save = mode === "save";
    const body = { surum: data.surum, tercih: p, ...keys };
    if (!p.model?.trim())
      return setError("OpenAI sekmesinde varsayılan modeli girin.");
    for (const [k, name, min, max] of [
      ...limits,
      ["ay", "Takvim ay sayısı", 1, 24],
    ]) {
      if (!Number.isInteger(p[k]) || p[k] < min || p[k] > max)
        return setError(
          name + " için " + min + " ile " + max + " arasında tam sayı girin.",
        );
    }
    if (save) {
      if (p.kapsam === "Secili" && !p.sohbetler.length)
        return setError("Satış sekmesinde en az bir sohbet seçin.");
      if (keys.openAiSil || keys.driveSil) {
        const names = [keys.openAiSil && "OpenAI", keys.driveSil && "Drive"]
          .filter(Boolean)
          .join(" ve ");
        if (
          window.prompt(
            names +
              " anahtarını Nastaria’dan kaldırmak için SIL yazın. Sağlayıcıdaki anahtar geçerli kalır.",
          ) !== "SIL"
        )
          return;
        body.silOnay = "SIL";
      }
      if (p.aktif && p.canli) {
        const scope =
          p.kapsam === "Tum"
            ? "Tüm sohbetler"
            : p.kapsam === "Secili"
              ? p.sohbetler.length + " seçili sohbet"
              : "Hiçbir sohbet";
        if (
          window.prompt(
            "Otomatik moddaki kanallar müşterilere doğrudan yanıt verebilir. Kapsam — " +
              scope +
              ". Onaylamak için CANLI yazın.",
          ) !== "CANLI"
        )
          return;
        body.onay = "CANLI";
      }
    } else if (mode === "drive") {
      body.klasor = folder;
      delete body.openAiKey;
    } else delete body.driveKey;
    busy.current = true;
    setOp(mode);
    try {
      const options = { timeout: 30000 };
      if (save) {
        const r = await api.put(url, body, options);
        if (r.data?.surum !== data.surum + 1) throw new Error();
        client.invalidateQueries({ queryKey: ["ai-satis"] });
        afterSave(r.data);
        notify("Ayarlar kaydedildi. Yeni işlemler bu ayarlarla çalışacak.");
      } else {
        const r = await api.post(url + "/kontrol/" + mode, body, options);
        notify(r.data.message + " Ayarlar kaydedilmedi.");
      }
    } catch (e) {
      setError(problem(e));
    } finally {
      setOp("");
      busy.current = false;
    }
  }
  function test(mode, text, disabled) {
    return (
      <button
        type="button"
        className={secondary}
        disabled={disabled}
        onClick={() => run(mode)}
      >
        <PlugZap size={16} />
        {op === mode ? "Kontrol ediliyor…" : text}
      </button>
    );
  }
  return (
    <fieldset
      disabled={!!op}
      className="grid min-w-0 items-start gap-5 xl:grid-cols-[minmax(0,1fr)_320px]"
    >
      <div className="min-w-0 space-y-4">
        {tab === "openai" && (
          <>
            <section className={card}>
              <Heading icon={KeyRound} title="OpenAI bağlantısı">
                İki asistan aynı anahtarı kullanır. Kaydedilmiş anahtar tekrar
                görüntülenemez.
              </Heading>
              {secret("openAi", "OpenAI")}
              {keys.openAiSil && (
                <p className="text-sm text-rose-700">
                  Kaydettiğinizde satış asistanı kapanır ve yeni villa
                  analizleri durur.
                </p>
              )}
              {test("openai", "Model erişimini test et", keys.openAiSil)}
            </section>
            <section className={card}>
              <Heading icon={Cpu} title="Model seçimi">
                Asistana özel alanı boş bırakırsanız varsayılan model
                kullanılır.
              </Heading>
              {input("model", "Varsayılan model", "gpt-5.4-mini")}
              <div className={grid}>
                {input("villaModel", "Villa Ekleme Asistanı", p.model)}
                {input("seoModel", "Villa SEO", p.model)}
                {input("satisModel", "AI Satış Asistanı", p.model)}
              </div>
              <p className={hint}>
                Villa analizi için JSON şeması, satış asistanı için araç
                çağrıları destekleyen bir model seçin. Erişim testi yalnızca
                model bilgilerini okur.
              </p>
            </section>
          </>
        )}
        {tab === "villa" && (
          <>
            <section className={card}>
              <Heading icon={Cloud} title="Google Drive">
                Villa fotoğraflarını herkese açık bir klasörden aktarın.
              </Heading>
              {secret("drive", "Google Drive")}
              <label className={label}>
                Test için klasör bağlantısı
                <input
                  className={field}
                  type="url"
                  maxLength={2048}
                  value={folder}
                  onChange={(e) => {
                    reset();
                    setFolder(e.target.value);
                  }}
                  placeholder="https://drive.google.com/drive/folders/…"
                />
              </label>
              {test(
                "drive",
                "Klasör erişimini test et",
                keys.driveSil || !folder.trim(),
              )}
              <p className={hint}>
                Test bağlantısı kaydedilmez. Anahtar kaldırılırsa varsa
                sunucudaki Drive servis hesabı kullanılır.
              </p>
            </section>
            <section className={card}>
              <Heading icon={SlidersHorizontal} title="Web sayfası analizi">
                Dinamik takvim ve fiyatları okumak için tarayıcı kullanın.
              </Heading>
              <Switch
                title="Tarayıcı otomasyonu"
                checked={p.tarayici}
                onChange={(v) => update({ tarayici: v })}
              >
                Kapatırsanız yalnızca statik içerik okunur.
              </Switch>
              {number(["ay", "Taranacak ay sayısı", 1, 24])}
              <details className="border-t border-slate-100 pt-4">
                <summary className="cursor-pointer text-sm font-semibold text-slate-700">
                  Gelişmiş ayarlar
                </summary>
                <div className={grid + " my-4"}>
                  {limits.map((item) => (
                    <div key={item[0]}>{number(item)}</div>
                  ))}
                </div>
                <Switch
                  title="Hata ayıklama"
                  checked={p.debug}
                  onChange={(v) => update({ debug: v })}
                >
                  Analiz sonucuna ham takvim ve fiyat bilgilerini ekler.
                </Switch>
              </details>
            </section>
          </>
        )}
        {tab === "satis" && (
          <>
            <section className={card}>
              <Heading icon={MessagesSquare} title="Satış asistanı">
                Otomatik yanıt yalnızca izin verilen sohbetlerde ve otomatik
                moddaki kanallarda çalışır.
              </Heading>
              <Switch
                title="Satış asistanı aktif"
                checked={p.aktif}
                onChange={(v) => update({ aktif: v, canli: false })}
              >
                Kapalıyken yeni müşteri mesajları işleme alınmaz.
              </Switch>
              <fieldset disabled={!p.aktif}>
                <Switch
                  title="Gerçek müşterilere mesaj gönder"
                  checked={p.aktif && p.canli}
                  onChange={(v) => update({ canli: v })}
                >
                  Kapalıyken asistan yalnızca öneri hazırlayabilir.
                </Switch>
              </fieldset>
              {input(
                "site",
                "Teklif bağlantılarının site adresi",
                "https://admin.goksoft.com",
                400,
              )}
              <Link
                href="/ai-satis"
                className="inline-flex items-center gap-1 text-sm font-semibold text-blue-700"
              >
                Kanal modları ve karşılama mesajı <ArrowUpRight size={16} />
              </Link>
            </section>
            <section className={card}>
              <Heading icon={ShieldCheck} title="İzin verilen sohbetler">
                Bu seçim WhatsApp ve Instagram için geçerlidir.
              </Heading>
              <select
                className={field}
                aria-label="Sohbet kapsamı"
                value={p.kapsam}
                onChange={(e) => update({ kapsam: e.target.value })}
              >
                <option value="Yok">Hiçbiri</option>
                <option value="Secili">Yalnızca seçili sohbetler</option>
                <option value="Tum">Tüm sohbetler</option>
              </select>
              {p.kapsam === "Secili" && (
                <Chats
                  value={p.sohbetler}
                  onChange={(v) => update({ sohbetler: v })}
                />
              )}
            </section>
          </>
        )}
      </div>
      <aside className={card + " xl:sticky xl:top-24"}>
        <Heading icon={Settings2} title="Kayıt durumu">
          {data.surum
            ? "Veritabanı · Sürüm " + data.surum
            : "Sunucu · İlk kayıt bekliyor"}
        </Heading>
        <dl className="space-y-3 text-sm">
          {[
            ["OpenAI", data.openAiVar ? "Kayıtlı" : "Eksik"],
            ["Drive anahtarı", data.driveVar ? "Kayıtlı" : "Eksik"],
            ["Satış asistanı", data.tercih.aktif ? "Açık" : "Kapalı"],
            [
              "Canlı gönderim",
              data.tercih.aktif && data.tercih.canli ? "Açık" : "Kapalı",
            ],
            ["Son kayıt", stamp(data.degisimUtc)],
            ["Yönetici ID", data.degistiren || "—"],
          ].map(([k, v]) => (
            <div key={k} className="flex justify-between gap-2">
              <dt className="text-slate-500">{k}</dt>
              <dd className="text-right font-medium text-slate-900">{v}</dd>
            </div>
          ))}
        </dl>
        <p className={hint}>
          Üç sekme birlikte kaydedilir.{" "}
          {data.surum
            ? "Boş anahtar alanları kayıtlı değerleri korur."
            : "İlk kayıtta mevcut sunucu ayarları ve anahtarlar veritabanına aktarılır."}
        </p>
        {dirty && (
          <p className="text-xs font-semibold text-amber-700">
            Kaydedilmemiş değişiklikler var.
          </p>
        )}
        {p.aktif && p.canli && (
          <p className="rounded-xl bg-amber-50 p-3 text-xs leading-5 text-amber-900">
            Canlı gönderim seçili. Kaydetmeden önce sohbet kapsamını kontrol
            edin.
          </p>
        )}
        <ErrorBox error={error} />
        <button
          className={primary + " w-full"}
          type="button"
          onClick={() => run("save")}
          disabled={!dirty && !!data.surum}
        >
          {op ? (
            <Loader2 className="animate-spin" size={17} />
          ) : (
            <Save size={17} />
          )}
          Ayarları kaydet
        </button>
      </aside>
    </fieldset>
  );
}
export default function Page() {
  return (
    <Suspense fallback={<Busy />}>
      <AiSettingsPage />
    </Suspense>
  );
}
function AiSettingsPage() {
  const params = useSearchParams();
  const { user } = useAuth();
  const admin = user?.role === "Admin";
  const [tab, setTab] = useState(
    params.get("tab") === "maliyet" ? "maliyet" : "openai",
  );
  const [notice, notify] = useState("");
  const client = useQueryClient();
  const queryKey = ["yapay-zeka", user?.id];
  const q = useQuery({
    queryKey,
    queryFn: async ({ signal }) => (await api.get(url, { signal })).data,
    enabled: admin,
    retry: false,
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
    gcTime: 0,
  });
  return (
    <div className="space-y-5 pb-6">
      <PageBanner
        scene="settings"
        title="Yapay Zekâ Ayarları"
        eyebrow="Yapay zekâ araçları"
        icon={Settings2}
        description="Bağlantıları, model seçimlerini ve otomatik gönderim izinlerini yönetin."
      >
        <BannerAction icon={Bot} href="/ai-satis">
          AI Satış Asistanı
        </BannerAction>
      </PageBanner>
      {!admin ? (
        <ErrorBox error="Bu sayfa için yönetici yetkisi gerekiyor." />
      ) : q.isPending ? (
        <Busy />
      ) : q.error ? (
        <ErrorBox error={problem(q.error)} retry={() => q.refetch()} />
      ) : (
        <>
          <SectionTabs
            items={tabs}
            label="Yapay zekâ ayarları"
            value={tab}
            onChange={(t) => {
              setTab(t);
              notify("");
            }}
          />
          <Notice message={notice} onClose={() => notify("")} />
          {tab === "maliyet" && <AiCosts userId={user.id} />}
          <div hidden={tab === "maliyet"}>
            <Editor
              key={q.data.surum}
              data={q.data}
              afterSave={(d) => client.setQueryData(queryKey, d)}
              tab={tab}
              notify={notify}
            />
          </div>
        </>
      )}
    </div>
  );
}
