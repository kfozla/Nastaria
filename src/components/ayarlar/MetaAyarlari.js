"use client";

import { useCallback, useEffect, useState } from "react";
import {
  ChevronDown,
  LockKeyhole,
  RefreshCw,
  Save,
  ShieldCheck,
  MessageCircle,
  Loader2,
} from "lucide-react";
import { FaMeta, FaInstagram } from "react-icons/fa6";
import apiClient from "@/app/lib/apiClient";
import { scheduleRequest } from "@/utils/scheduleRequest";

const url = "/entegrasyonlar/meta";
const publicFields = [
  "surum",
  "appId",
  "graphVersion",
  "instagramConfigId",
  "whatsAppConfigId",
  "redirectUri",
  "frontendUrl",
  "humanAgentEnabled",
  "whatsAppOAuthAcik",
  "phoneNumberId",
];
const secrets = [
  "appSecret",
  "instagramVerify",
  "whatsAppVerify",
  "manuelToken",
];
const button =
  "inline-flex min-h-10 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50";

function formData(data) {
  return {
    ...Object.fromEntries(publicFields.map((k) => [k, data[k] ?? ""])),
    ...Object.fromEntries(secrets.map((k) => [k, ""])),
    manuelSil: false,
  };
}

function errorText(err) {
  const { data, status } = err.response || {};
  if (status === 403)
    return "Bu ayarları yalnızca yetkili yönetici düzenleyebilir.";
  if (status === 400)
    return "ID, adres, sürüm ve alan uzunluklarını kontrol edin.";
  return (
    data?.message ||
    "Meta ayarlarına ulaşılamadı. API bağlantısını kontrol edin."
  );
}

export default function MetaAyarlari({ onSaved }) {
  const [saved, setSaved] = useState(null);
  const [form, setForm] = useState(null);
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState("load");
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");
  const [forbidden, setForbidden] = useState(false);

  const load = useCallback(async () => {
    setBusy("load");
    setNotice("");
    setError("");
    try {
      const { data } = await apiClient.get(url);
      setSaved(data);
      setForm(formData(data));
    } catch (err) {
      if (err.response?.status === 403) setForbidden(true);
      setError(errorText(err));
    } finally {
      setBusy("");
    }
  }, []);

  useEffect(() => scheduleRequest(load), [load]);

  if (forbidden) {
    return (
      <p className="rounded-xl border border-slate-200 bg-white p-4 text-sm text-slate-600">
        {error}
      </p>
    );
  }

  function change(key, value) {
    setForm((old) => ({
      ...old,
      [key]: value,
      ...(key === "manuelSil" ? { manuelToken: "" } : {}),
    }));
    setNotice("");
    setError("");
  }

  function field(key, label, hint = "", wide = false) {
    const secret = secrets.includes(key);
    const stored = secret && saved[key + "Var"];
    const disabled =
      form.manuelSil && (key === "manuelToken" || key === "phoneNumberId");
    return (
      <label className={wide ? "block min-w-0 sm:col-span-2" : "block min-w-0"}>
        <span className="flex flex-wrap items-center gap-1.5 text-xs font-semibold text-slate-700">
          {secret && <LockKeyhole size={13} aria-hidden />}
          {key.endsWith("Verify") ? "Webhook tokenı" : label}
          {secret && (
            <span className={stored ? "text-emerald-700" : "text-slate-500"}>
              · {stored ? "Tanımlı" : "Eksik"}
            </span>
          )}
        </span>
        <input
          aria-label={label}
          className="mt-1.5 block h-10 w-full min-w-0 rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-900 outline-none focus:border-teal-600 focus:ring-2 focus:ring-teal-100 disabled:bg-slate-100"
          type={
            secret
              ? "password"
              : key.endsWith("Url") || key.endsWith("Uri")
                ? "url"
                : "text"
          }
          inputMode={key.endsWith("Id") ? "numeric" : undefined}
          autoComplete={secret ? "new-password" : "off"}
          spellCheck={false}
          maxLength={
            key === "manuelToken"
              ? 8192
              : key === "phoneNumberId"
                ? 64
                : key.endsWith("Id")
                  ? 32
                  : 512
          }
          value={form[key]}
          onChange={(e) => change(key, e.target.value)}
          disabled={disabled}
          placeholder={stored ? "Boş bırakırsanız korunur" : hint}
        />
      </label>
    );
  }

  function toggle(key, label, note) {
    return (
      <label className="flex cursor-pointer items-start gap-2.5 text-sm text-slate-800 sm:col-span-2">
        <input
          type="checkbox"
          checked={!!form[key]}
          onChange={(e) => change(key, e.target.checked)}
          className="mt-0.5 size-4 shrink-0 accent-teal-700"
        />
        <span>
          <strong className="font-semibold">{label}</strong>
          <span className="mt-1 block text-xs leading-5 text-slate-500">
            {note}
          </span>
        </span>
      </label>
    );
  }

  async function send(test) {
    if (busy) return;
    if (!test) {
      const confirmText = form.manuelSil
        ? "Manuel WhatsApp tokenı ve numara ID’si kaldırılacak. OAuth ile bağlı hesaplara dokunulmaz."
        : saved.surum === 0
          ? "Mevcut gizli değerler dahil bu ayarlar şifreli olarak veritabanına taşınacak."
          : "Yeni ayarlar sonraki isteklerde kullanılacak. Açık OAuth girişlerini yeniden başlatmanız gerekebilir.";
      const activation = form.manuelToken.trim()
        ? " Yeni manuel token doğrulanırsa bu numarada WhatsApp bağlantısı etkinleştirilecek."
        : "";
      if (!window.confirm(confirmText + activation + " Kaydedilsin mi?"))
        return;
    }
    setError("");
    setNotice("");
    setBusy(test ? "test" : "save");
    try {
      const options = { timeout: 20000 };
      if (test) {
        const { data } = await apiClient.post(
          url + "/whatsapp-kontrol",
          form,
          options,
        );
        setNotice(
          "Meta numara erişimini doğruladı (" +
            (data.numara || data.phoneNumberId) +
            "). Mesaj gönderilmedi, ayarlar kaydedilmedi.",
        );
      } else {
        const { data } = await apiClient.put(url, form, options);
        setSaved(data);
        setForm(formData(data));
        setNotice(
          "Meta ayarları kaydedildi. Bağlı OAuth hesaplarınız korundu." +
            (data.appId !== saved.appId ||
            data.graphVersion !== saved.graphVersion
              ? " Yeni bir WhatsApp girişi başlatmadan önce sayfayı yenileyin."
              : ""),
        );
        onSaved(data.surum);
      }
    } catch (err) {
      setError(errorText(err));
    } finally {
      setBusy("");
    }
  }

  return (
    <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      <button
        type="button"
        aria-expanded={open}
        disabled={!!busy || !saved}
        onClick={() => {
          if (open) {
            setForm(formData(saved));
            setNotice("");
            setError("");
          }
          setOpen(!open);
        }}
        className="flex w-full flex-wrap items-center gap-3 p-5 text-left hover:bg-slate-50 sm:p-6"
      >
        <span className="rounded-xl bg-blue-50 p-3 text-blue-600">
          <FaMeta size={23} />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block font-bold text-slate-900">
            Meta bağlantı ayarları
          </span>
          <span className="mt-1 block text-xs text-slate-500">
            Ortak uygulama, Instagram ve WhatsApp
          </span>
        </span>
        {saved && (
          <span className="rounded-full bg-teal-50 px-3 py-1 text-xs font-semibold text-teal-800">
            {saved.surum ? "Veritabanı · v" + saved.surum : "EC2 ayarları"}
          </span>
        )}
        {busy ? (
          <Loader2 className="animate-spin" size={18} />
        ) : (
          <ChevronDown size={18} className={open ? "rotate-180" : ""} />
        )}
      </button>
      {!saved && error && (
        <div className="px-5 pb-4 text-sm text-red-700">
          {error}{" "}
          <button type="button" className="underline" onClick={load}>
            Yenile
          </button>
        </div>
      )}
      {open && saved && (
        <fieldset
          disabled={!!busy}
          className="min-w-0 space-y-5 border-t border-slate-100 p-5 sm:p-6"
        >
          <div className="flex items-start gap-2 rounded-xl bg-slate-50 p-4 text-xs leading-5 text-slate-600">
            <ShieldCheck size={18} className="shrink-0 text-teal-700" />
            <p>
              {saved.surum
                ? "Kayıtlı değerler kullanılıyor."
                : "İlk kayıtta EC2’deki değerler aktarılır."}{" "}
              Gizli alanları yalnızca değiştirmek için doldurun. Kartı
              kapatırsanız kaydedilmemiş değişiklikler silinir.
            </p>
          </div>
          {saved.cakisma && (
            <p
              role="alert"
              className="rounded-xl bg-amber-50 p-4 text-sm text-amber-900"
            >
              EC2’de App ID, App Secret veya Graph sürümleri farklı. İlk
              kayıttan önce aynı Meta uygulamasını kullandığınızı doğrulayıp
              değerleri eşitleyin.
            </p>
          )}
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {field("appId", "Meta App ID")}
            {field("appSecret", "App Secret")}
            {field("graphVersion", "Graph API sürümü", "v27.0")}
          </div>
          <div className="grid items-start gap-4 xl:grid-cols-2">
            <div className="grid min-w-0 gap-4 rounded-xl border border-slate-200 p-4 sm:grid-cols-2">
              <h3 className="flex items-center gap-2 text-sm font-bold text-slate-900 sm:col-span-2">
                <FaInstagram size={18} className="text-pink-600" />
                Instagram
              </h3>
              {field("instagramConfigId", "Instagram Config ID")}
              {field("instagramVerify", "Instagram Webhook Verify Token")}
              {field(
                "redirectUri",
                "OAuth callback adresi",
                "https://api.goksoft.com/api/instagram/oauth/callback",
                true,
              )}
              {field(
                "frontendUrl",
                "Panel adresi",
                "https://admin.goksoft.com",
                true,
              )}
              {toggle(
                "humanAgentEnabled",
                "Human Agent",
                "Yalnızca Meta onayı varsa açın. Otomatik yanıtların süresini uzatmaz.",
              )}
              <p className="text-xs leading-5 text-slate-500 sm:col-span-2">
                Instagram erişim tokenı aşağıdaki hesap girişinden alınır.
                Mevcut bağlantı için yeniden giriş gerekmez.
              </p>
            </div>
            <div className="grid min-w-0 gap-4 rounded-xl border border-slate-200 p-4 sm:grid-cols-2">
              <h3 className="flex items-center gap-2 text-sm font-bold text-slate-900 sm:col-span-2">
                <MessageCircle size={18} className="text-green-600" />
                WhatsApp
              </h3>
              {field("whatsAppConfigId", "WhatsApp Config ID")}
              {field("whatsAppVerify", "WhatsApp Webhook Verify Token")}
              {toggle(
                "whatsAppOAuthAcik",
                "Meta ile girişe izin ver",
                "Doğrulama beklerken kapatabilirsiniz. Mevcut OAuth bağlantıları ve manuel numara çalışmaya devam eder.",
              )}
              {field("phoneNumberId", "Phone Number ID", "Meta numara kimliği")}
              {field("manuelToken", "Manuel Access Token", "Bearer olmadan")}
              {saved.manuelTokenVar &&
                toggle(
                  "manuelSil",
                  "Manuel tokenı kaldır",
                  "Gönderim için kayıtlı numara ve token silinir. Gelen webhook aboneliği ve mesaj geçmişi korunur.",
                )}
              <button
                type="button"
                disabled={
                  !!busy ||
                  form.manuelSil ||
                  !form.phoneNumberId ||
                  !(form.manuelToken || saved.manuelTokenVar)
                }
                className={button + " sm:col-span-2"}
                onClick={() => send(true)}
              >
                {busy === "test" ? (
                  <Loader2 className="animate-spin" size={16} />
                ) : (
                  <ShieldCheck size={16} />
                )}{" "}
                Manuel erişimi kontrol et
              </button>
            </div>
          </div>
          {error && (
            <p
              role="alert"
              className="rounded-xl bg-red-50 p-3 text-sm text-red-800"
            >
              {error}
            </p>
          )}
          {notice && (
            <p
              role="status"
              className="rounded-xl bg-teal-50 p-3 text-sm text-teal-900"
            >
              {notice}
            </p>
          )}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-xs text-slate-500">
              {saved.degisimUtc
                ? "Son kayıt · " +
                  new Date(saved.degisimUtc).toLocaleString("tr-TR") +
                  " · Yönetici #" +
                  saved.degistiren
                : "Henüz veritabanına kaydedilmedi"}
            </p>
            <div className="flex flex-wrap gap-2">
              <button type="button" className={button} onClick={load}>
                <RefreshCw size={15} />
                Yeniden yükle
              </button>
              <button
                type="button"
                onClick={() => send(false)}
                disabled={!!busy || saved.cakisma}
                className="inline-flex min-h-10 items-center gap-2 rounded-xl bg-teal-700 px-4 py-2 text-sm font-semibold text-white hover:bg-teal-800 disabled:opacity-50"
              >
                {busy === "save" ? (
                  <Loader2 className="animate-spin" size={16} />
                ) : (
                  <Save size={16} />
                )}
                {saved.surum ? "Ayarları kaydet" : "Veritabanına aktar"}
              </button>
            </div>
          </div>
        </fieldset>
      )}
    </section>
  );
}
