"use client";

import { useEffect, useState, useRef } from "react";
import {
  KeyRound,
  Radio,
  Send,
  Unplug,
  Wallet,
  Save,
  ShieldCheck,
  Trash2,
  Loader2,
  CheckCircle2,
  CircleAlert,
} from "lucide-react";
import {
  getNetgsm,
  netgsmAction,
  getSmsApiError,
} from "@/app/services/sms.service";
import { Notice } from "@/components/common/Controls";
import {
  panel,
  primary,
  secondary,
  Heading,
  field,
  Switch,
  stamp,
  Busy,
} from "@/components/ai-satis/ui";

const box = panel + " space-y-4 p-5";
const caption = "text-xs leading-5 text-slate-500";
const label = "grid gap-1.5 text-sm font-semibold text-slate-700";
const profile = (b) => (b ? "Sandbox" : "Canlı");
function errorText(e) {
  if (e?.response?.status === 403)
    return "Bu bağlantıyı yalnızca Netgsm__YoneticiId ile tanımlanmış yönetici düzenleyebilir.";
  if (e?.response?.data?.errors) return "Formdaki bilgileri kontrol edin.";
  if (!e?.response)
    return "İşlem sonucu alınamadı. Tekrar denemeden önce sayfayı yenileyin.";
  return getSmsApiError(e, "Netgsm bağlantısı doğrulanamadı.");
}
function Alert({ text }) {
  return text ? (
    <div
      role="alert"
      className="flex gap-2 rounded-xl bg-rose-50 p-3 text-sm text-rose-800"
    >
      <CircleAlert className="shrink-0" size={17} />
      <span className="break-words">{text}</span>
    </div>
  ) : null;
}
export default function NetgsmSettings({ master, onSaved }) {
  const [data, setData] = useState(null);
  const [err, setErr] = useState("");
  const [success, setSuccess] = useState("");
  const [reload, setReload] = useState(0);
  useEffect(() => {
    const c = new AbortController();
    getNetgsm(c.signal)
      .then((v) => {
        if (!c.signal.aborted) setData(v);
      })
      .catch((e) => {
        if (!c.signal.aborted) setErr(errorText(e));
      });
    return () => c.abort();
  }, [reload]);
  if (err)
    return (
      <section className={box}>
        <Alert text={err} />
        <button
          className={secondary}
          type="button"
          onClick={() => {
            setErr("");
            setReload((x) => x + 1);
          }}
        >
          Yeniden dene
        </button>
      </section>
    );
  if (!data) return <Busy />;
  return (
    <div className="space-y-4">
      <Notice message={success} onClose={() => setSuccess("")} />
      <Connection
        key={data.surum}
        data={data}
        master={master}
        notify={setSuccess}
        save={(d) => {
          setData(d);
          onSaved(d);
        }}
      />
    </div>
  );
}
function Connection({ data, master, notify, save }) {
  const [sandbox, setSandbox] = useState(data.sandbox);
  const [sender, setSender] = useState(
    data.sandbox ? data.testBaslik : data.canliBaslik,
  );
  const [username, setUsername] = useState(data.testKullanici);
  const [secret, setSecret] = useState("");
  const [live, setLive] = useState(
    !data.sandbox && data.productionAllowed && data.canliGonderim,
  );
  const [catalog, setCatalog] = useState(null);
  const [error, setError] = useState("");
  const [op, setOp] = useState("");
  const lock = useRef(false);
  const stored = sandbox ? data.testParolaVar : data.canliAnahtarVar;
  const selected = data.sandbox === sandbox;
  const oldSender = sandbox ? data.testBaslik : data.canliBaslik;
  const dirty =
    secret ||
    sender !== oldSender ||
    username !== data.testKullanici ||
    live !==
      (!sandbox && selected && data.productionAllowed && data.canliGonderim);
  const last = sandbox ? data.testDogrulamaUtc : data.canliDogrulamaUtc;
  function reset() {
    notify("");
    setError("");
  }
  function invalidate() {
    reset();
    setCatalog(null);
  }
  function change(b) {
    if (
      sandbox === b ||
      (dirty &&
        !window.confirm(
          "Kaydedilmemiş değişiklikler kaybolacak. Profil değiştirilsin mi?",
        ))
    )
      return;
    invalidate();
    setSandbox(b);
    setUsername(data.testKullanici);
    setSecret("");
    setSender(b ? data.testBaslik : data.canliBaslik);
    setLive(
      !b && !data.sandbox && data.productionAllowed && data.canliGonderim,
    );
  }
  async function run(action) {
    if (lock.current) return;
    reset();
    const body = { sandbox, surum: data.surum };
    const remove = action === "sil",
      disconnect = action === "kes",
      test = action === "test-sms",
      saving = action === "kaydet";
    if (remove || disconnect) {
      const code = remove ? "SIL" : "KES";
      const info = remove
        ? "Seçili profilin kayıtlı erişim bilgisi kaldırılır. Bu işlem Netgsm hesabınızdaki bilgiyi iptal etmez."
        : "Gönderim durur. Erişim bilgileri saklanır.";
      if (
        window.prompt(
          profile(sandbox) +
            " — " +
            info +
            " Bekleyen kayıtlar yeniden gönderilmez. Onay için " +
            code +
            " yazın.",
        ) !== code
      )
        return;
      body.onay = code;
    } else {
      if (!stored && !secret.trim())
        return setError(
          sandbox ? "Test parolasını girin." : "Canlı API anahtarını girin.",
        );
      if (sandbox && !username.trim())
        return setError("Test kullanıcı adını girin.");
      if ((test || saving) && !sender.trim())
        return setError("Önce bağlantıyı test edip gönderici başlığını seçin.");
      body.baslik = sender.trim();
      if (sandbox) {
        body.kullanici = username.trim();
        body.parola = secret || null;
      } else {
        body.apiKey = secret.trim() || null;
        body.canliGonderim = live;
      }
      if (test) {
        if (
          !sandbox ||
          !window.confirm(
            "Sandbox ortamında örnek numaraya bir deneme isteği gönderilsin mi? Gerçek SMS gönderilmez.",
          )
        )
          return;
        body.onay = "TEST";
      }
      if (saving) {
        const warning =
          "Kayıt sonrasında önceki bağlantı sürümünde bekleyen SMS’ler gönderilmeyecek.";
        if (!sandbox && live) {
          if (
            window.prompt(
              "Gerçek SMS gönderimi açılacak. " +
                warning +
                " Onay için CANLI yazın.",
            ) !== "CANLI"
          )
            return;
          body.onay = "CANLI";
        } else if (
          (!selected || (data.bagli && data.surum > 0)) &&
          !window.confirm(
            profile(sandbox) +
              " profili seçilecek. " +
              warning +
              " Devam edilsin mi?",
          )
        )
          return;
      }
    }
    lock.current = true;
    setOp(action);
    try {
      const res = await netgsmAction(action, body);
      if (action === "kontrol") {
        const usable = res.basliklar.filter((b) => b.uygun);
        setCatalog(res);
        if (!usable.some((b) => b.ad === sender))
          setSender(usable.length === 1 ? usable[0].ad : "");
        if (!usable.length)
          setError(
            "Hesap doğrulandı ancak kullanılabilir gönderici başlığı yok.",
          );
      } else if (test) {
        notify(res.message + (res.jobId ? " İşlem no " + res.jobId : ""));
      } else {
        if (res.surum !== data.surum + 1) throw new Error();
        setSecret("");
        save(res);
        notify(
          remove
            ? "Seçili profilin erişim bilgisi silindi."
            : disconnect
              ? "Netgsm bağlantısı kapatıldı. Erişim bilgileri korundu."
              : "Netgsm ayarları kaydedildi. Yeni SMS’ler bu profili kullanacak.",
        );
      }
    } catch (e) {
      setCatalog(null);
      setError(errorText(e));
    } finally {
      lock.current = false;
      setOp("");
    }
  }
  function button(action, text, Icon, style, disabled = false) {
    return (
      <button
        type="button"
        disabled={disabled}
        className={style}
        onClick={() => run(action)}
      >
        {op === action ? (
          <Loader2 size={16} className="animate-spin" />
        ) : (
          <Icon size={16} />
        )}
        {text}
      </button>
    );
  }
  return (
    <fieldset
      disabled={!!op}
      className="grid min-w-0 items-start gap-5 xl:grid-cols-[minmax(0,1fr)_340px]"
    >
      <div className="min-w-0 space-y-4">
        <section className={box}>
          <Heading icon={KeyRound} title="Netgsm bağlantısı">
            Profilleri ayrı tutun. Yalnızca kaydettiğiniz profil yeni
            rezervasyon bildirimlerinde kullanılır.
          </Heading>
          <div className="flex flex-wrap gap-2">
            {[true, false].map((b) => (
              <button
                key={String(b)}
                type="button"
                className={sandbox === b ? primary : secondary}
                aria-pressed={sandbox === b}
                onClick={() => change(b)}
              >
                {profile(b)}
                {b === data.sandbox ? " · Seçili ortam" : ""}
              </button>
            ))}
          </div>
          {!selected && (
            <p className="rounded-xl bg-blue-50 p-3 text-sm text-blue-900">
              Kaydedene kadar {profile(data.sandbox)} ortamı seçili kalır.
            </p>
          )}
          <div className={sandbox ? "grid gap-4 sm:grid-cols-2" : ""}>
            {sandbox && (
              <label className={label}>
                Test kullanıcı adı
                <input
                  className={field}
                  maxLength={128}
                  autoComplete="off"
                  value={username}
                  onChange={(e) => {
                    invalidate();
                    setUsername(e.target.value);
                  }}
                />
              </label>
            )}
            <label className={label}>
              {sandbox ? "Test parolası" : "Canlı API anahtarı"}
              <input
                className={field}
                type="password"
                autoComplete="new-password"
                maxLength={sandbox ? 4096 : 8192}
                value={secret}
                placeholder={
                  stored
                    ? "Kayıtlı · Korumak için boş bırakın"
                    : sandbox
                      ? "Test parolasını girin"
                      : "API anahtarını girin"
                }
                onChange={(e) => {
                  invalidate();
                  setSecret(e.target.value);
                }}
              />
            </label>
          </div>
          <p className={caption}>
            Parola ve anahtar şifreli saklanır. Kayıtlı değerler tekrar
            gösterilmez.
          </p>
          {button(
            "kontrol",
            "Bağlantıyı test et ve başlıkları getir",
            ShieldCheck,
            secondary,
          )}
          {catalog && (
            <div
              role="status"
              className="flex items-center gap-2 text-sm font-medium text-teal-700"
            >
              <CheckCircle2 size={17} />
              Hesap doğrulandı. Sonuçlar henüz kaydedilmedi.
            </div>
          )}
          <label className={label}>
            Gönderici başlığı
            <select
              className={field}
              value={sender}
              onChange={(e) => {
                reset();
                setSender(e.target.value);
              }}
            >
              <option value="">
                {catalog ? "Başlık seçin" : "Önce bağlantıyı test edin"}
              </option>
              {catalog
                ? catalog.basliklar.map((b) => (
                    <option key={b.ad} value={b.ad} disabled={!b.uygun}>
                      {b.ad}
                      {b.uygun ? "" : " · Kullanılamıyor"}
                    </option>
                  ))
                : sender && <option value={sender}>{sender}</option>}
            </select>
          </label>
          {sandbox ? (
            <div className="space-y-2 border-t border-slate-100 pt-4">
              {button(
                "test-sms",
                "Test SMS’i gönder",
                Send,
                secondary,
                !sender || !catalog,
              )}
              <p className={caption}>
                Sabit örnek numara kullanılır. Mesaj müşteriye gitmez ve
                rezervasyon geçmişine eklenmez.
              </p>
            </div>
          ) : (
            <div className="border-t border-slate-100">
              <fieldset disabled={!data.productionAllowed}>
                <Switch
                  checked={live}
                  onChange={(v) => {
                    reset();
                    setLive(v);
                  }}
                  title="Canlı SMS gönderimi"
                >
                  Rezervasyonlara bağlı gerçek SMS gönderimlerine izin verir.
                </Switch>
              </fieldset>
              {!data.productionAllowed && (
                <p className="rounded-xl bg-amber-50 p-3 text-sm text-amber-900">
                  Sunucuda canlı gönderim kapalı. Hesap bilgilerinizi kontrol
                  edip kaydedebilirsiniz.
                </p>
              )}
            </div>
          )}
          <Alert text={error} />
        </section>
        {catalog && (
          <section className={box}>
            <Heading icon={Wallet} title="Paketler ve bakiye">
              {profile(sandbox)} hesabından son sorguda alınan değerler
            </Heading>
            {catalog.bakiye?.length ? (
              <dl className="grid gap-3 sm:grid-cols-2">
                {catalog.bakiye.map((b, i) => (
                  <div key={i} className="rounded-xl bg-slate-50 p-4">
                    <dt className={caption}>{b.tur}</dt>
                    <dd className="mt-1 text-xl font-semibold text-slate-900">
                      {b.miktar}
                    </dd>
                  </div>
                ))}
              </dl>
            ) : (
              <p className={caption}>
                {catalog.bakiye
                  ? "Paket bilgisi bulunamadı."
                  : "Bakiye okunamadı. Başlıkları kullanabilirsiniz."}
              </p>
            )}
          </section>
        )}
      </div>
      <aside className={box + " xl:sticky xl:top-24"}>
        <Heading icon={Radio} title="Kayıt durumu">
          {data.surum
            ? "Veritabanı · Sürüm " + data.surum
            : "Sunucu · İlk kayıt bekliyor"}
        </Heading>
        <dl className="space-y-3 text-sm">
          {[
            ["Seçili ortam", profile(data.sandbox)],
            ["Bağlantı", data.bagli ? "Tanımlı" : "Kesildi"],
            ["SMS otomasyonu", master ? "Açık" : "Kapalı"],
            ["Sunucu canlı izni", data.productionAllowed ? "Açık" : "Kapalı"],
            [
              "Otomatik gönderim",
              master && data.gonderimHazir ? profile(data.sandbox) : "Kapalı",
            ],
            ["Son kayıt", stamp(data.degisimUtc)],
            ["Yönetici ID", data.degistiren || "—"],
            [profile(sandbox) + " doğrulaması", last ? stamp(last) : "—"],
          ].map(([k, v]) => (
            <div key={k} className="flex justify-between gap-2">
              <dt className="text-slate-500">{k}</dt>
              <dd className="text-right font-medium text-slate-900">{v}</dd>
            </div>
          ))}
        </dl>
        <p className={caption}>
          Kaydetmek bağlantıyı yeniden doğrular. Eski sürümde bekleyen SMS’ler
          yeni bağlantıyla gönderilmez.
        </p>
        {button(
          "kaydet",
          "Ayarları kaydet",
          Save,
          primary + " w-full",
          !sender || (selected && data.surum > 0 && data.bagli && !dirty),
        )}
        {selected &&
          data.bagli &&
          button("kes", "Bağlantıyı kes", Unplug, secondary + " w-full")}
        {stored &&
          button(
            "sil",
            sandbox ? "Test parolasını sil" : "Canlı anahtarı sil",
            Trash2,
            secondary + " w-full text-rose-700",
          )}
      </aside>
    </fieldset>
  );
}
