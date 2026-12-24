import { AlertCircle, ChevronRight, Loader2, Check, X } from "lucide-react";
import { FaInstagram, FaWhatsapp } from "react-icons/fa";
import { salesError } from "@/app/services/aiSatis.service";

export const panel =
  "min-w-0 rounded-2xl border border-slate-200 bg-white shadow-sm";
export const button =
  "inline-flex min-h-10 items-center justify-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition disabled:opacity-50";
export const primary = button + " bg-blue-600 text-white hover:bg-blue-700";
export const secondary =
  button + " border border-slate-200 bg-white text-slate-700 hover:bg-slate-50";
export const field =
  "w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-800 outline-none focus:border-teal-600 focus:ring-3 focus:ring-teal-50";
export const channels = [
  {
    key: "whatsApp",
    id: "wa",
    name: "WhatsApp",
    Icon: FaWhatsapp,
    color: "bg-emerald-50 text-emerald-700",
  },
  {
    key: "instagram",
    id: "ig",
    name: "Instagram",
    Icon: FaInstagram,
    color: "bg-pink-50 text-pink-700",
  },
];
export const modes = { Kapali: "Kapalı", Oneri: "Öneri", Otomatik: "Otomatik" };
export const stages = {
  Bilgi: "Bilgi toplama",
  TalepBilgi: "Talep bilgileri",
  Iletisim: "İletişim bilgileri",
  Onay: "Onay bekliyor",
  Beklemede: "Bekleyen talep",
  Personel: "Personelde",
  Teklif: "Teklif",
  Secim: "Villa seçimi",
  Detay: "Villa detayı",
};
export const states = {
  Personel: "Personel mesajı",
  Pasif: "Pasif",
  Yeni: "Sırada",
  Birlesti: "Birleştirildi",
  Oneri: "Öneri",
  Gonderiliyor: "Gönderiliyor",
  Gonderildi: "Gönderildi",
  Durduruldu: "Durduruldu",
  Hata: "Hata",
  Belirsiz: "Gönderim belirsiz",
  SuresiDoldu: "Süresi doldu",
};
export const amount = (value) =>
  Number(value).toLocaleString("tr-TR", {
    style: "currency",
    currency: "TRY",
    maximumFractionDigits: 2,
  });
export const num = (value) => Number(value).toLocaleString("tr-TR");
export const date = (value) =>
  value ? value.split("T")[0].split("-").reverse().join(".") : "—";
export function stamp(value) {
  if (!value || value.startsWith("9999-")) return "Henüz kaydedilmedi";
  const time = new Date(/Z$|[+-]\d\d:\d\d$/.test(value) ? value : value + "Z");
  return Number.isNaN(time.getTime())
    ? "—"
    : time.toLocaleString("tr-TR", {
        dateStyle: "short",
        timeStyle: "short",
        timeZone: "Europe/Istanbul",
      });
}
export function ErrorBox({ error, retry }) {
  if (!error) return null;
  return (
    <div
      role="alert"
      className="flex flex-wrap items-center gap-2 rounded-xl bg-rose-50 px-4 py-3 text-sm text-rose-800"
    >
      <AlertCircle size={17} />
      <span className="min-w-32 flex-1 break-words">
        {typeof error === "string" ? error : salesError(error)}
      </span>
      {retry && (
        <button
          type="button"
          onClick={retry}
          className="font-semibold underline"
        >
          Yeniden dene
        </button>
      )}
    </div>
  );
}
export function Busy() {
  return (
    <p
      role="status"
      className="flex items-center justify-center gap-2 p-9 text-sm text-slate-600"
    >
      <Loader2 className="animate-spin" size={18} /> Yükleniyor…
    </p>
  );
}
export function Heading({ icon: Icon, title, children }) {
  return (
    <div className="flex items-start gap-3">
      <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-teal-50 text-teal-700">
        <Icon size={20} />
      </span>
      <div>
        <h2 className="text-base font-bold text-slate-900">{title}</h2>
        {children && (
          <p className="mt-0.5 text-xs leading-5 text-slate-500">{children}</p>
        )}
      </div>
    </div>
  );
}
export function Switch({ checked, onChange, title, children }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={title}
      onClick={() => onChange(!checked)}
      className="flex w-full items-center justify-between gap-4 py-3.5 text-left"
    >
      <span>
        <span className="block text-sm font-semibold text-slate-800">
          {title}
        </span>
        <span className="mt-0.5 block text-xs leading-5 text-slate-500">
          {children}
        </span>
      </span>
      <span
        className={
          "flex h-6 w-11 shrink-0 items-center rounded-full p-0.5 transition " +
          (checked ? "bg-teal-600" : "bg-slate-300")
        }
      >
        <span
          className={
            "grid size-5 place-items-center rounded-full bg-white shadow transition " +
            (checked ? "translate-x-5 text-teal-700" : "text-slate-500")
          }
        >
          {checked ? <Check size={13} /> : <X size={12} />}
        </span>
      </span>
    </button>
  );
}
export function Context({ data }) {
  if (!data) return null;
  return (
    <div className="space-y-3">
      <dl className="grid grid-cols-2 gap-3 text-xs">
        {Object.entries({
          Aşama: stages[data.asama] || data.asama || "Başlangıç",
          "Kişi sayısı": data.kisi || "—",
          Giriş: date(data.giris),
          Çıkış: date(data.cikis),
          ...(data.butce ? { Bütçe: amount(data.butce) } : {}),
          ...(data.kayitId ? { Talep: "#" + data.kayitId } : {}),
        }).map(([label, val]) => (
          <div key={label}>
            <dt className="text-slate-500">{label}</dt>
            <dd className="mt-1 font-semibold text-slate-900">{val}</dd>
          </div>
        ))}
      </dl>
      {data.secim && (
        <p className="flex items-center gap-1 text-xs font-semibold text-teal-800">
          <ChevronRight size={14} />
          {data.secim.ad}
        </p>
      )}
      {!!data.secenekler?.length && (
        <div className="space-y-2 border-t border-slate-100 pt-3">
          <p className="text-xs font-semibold text-slate-600">
            Sunulan villalar
          </p>
          {data.secenekler.map((v) => (
            <details key={v.id} className="rounded-xl bg-slate-50 p-3 text-xs">
              <summary className="cursor-pointer font-semibold text-slate-800">
                {v.ad} · {amount(v.toplam)}
              </summary>
              <div className="mt-2 space-y-1 leading-5 text-slate-600">
                Konaklama {amount(v.konaklama)}
                <br />
                Temizlik {amount(v.temizlik)}
                <br />
                Depozito {amount(v.depozito)}
              </div>
            </details>
          ))}
        </div>
      )}
    </div>
  );
}
