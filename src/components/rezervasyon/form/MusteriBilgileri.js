import { UserRound, Phone, Mail } from "lucide-react";
import {
  inputClass,
  labelClass,
} from "@/components/rezervasyon/form/formAlanlari";

export function MusteriBilgileri({ form, update }) {
  return (
    <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      <div className="flex items-center gap-3 border-b border-slate-100 p-5 sm:p-6">
        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
          <UserRound size={21} />
        </div>
        <div>
          <h2 className="text-base font-bold text-slate-900">
            Müşteri Bilgileri
          </h2>
          <p className="mt-1 text-xs text-slate-500">
            Rezervasyon sahibinin iletişim bilgileri
          </p>
        </div>
      </div>
      <div className="grid grid-cols-1 gap-5 p-5 sm:grid-cols-2 sm:p-6">
        <div>
          <label htmlFor="rez-ad" className={labelClass}>
            Ad <span className="text-red-500">*</span>
          </label>
          <input
            id="rez-ad"
            required
            value={form.musteriAd}
            onChange={(e) => update("musteriAd", e.target.value)}
            placeholder="Müşteri adı"
            className={inputClass}
          />
        </div>
        <div>
          <label htmlFor="rez-soyad" className={labelClass}>
            Soyad <span className="text-red-500">*</span>
          </label>
          <input
            id="rez-soyad"
            required
            value={form.musteriSoyad}
            onChange={(e) => update("musteriSoyad", e.target.value)}
            placeholder="Müşteri soyadı"
            className={inputClass}
          />
        </div>
        <div>
          <label htmlFor="rez-tel" className={labelClass}>
            <Phone size={14} className="mr-1 inline text-slate-400" />
            Telefon <span className="text-red-500">*</span>
          </label>
          <input
            id="rez-tel"
            type="tel"
            required
            value={form.telefon}
            onChange={(e) => update("telefon", e.target.value)}
            placeholder="05xx xxx xx xx"
            className={inputClass}
          />
        </div>
        <div>
          <label htmlFor="rez-email" className={labelClass}>
            <Mail size={14} className="mr-1 inline text-slate-400" />
            E-posta
          </label>
          <input
            id="rez-email"
            type="email"
            value={form.email}
            onChange={(e) => update("email", e.target.value)}
            placeholder="ornek@mail.com"
            className={inputClass}
          />
        </div>
      </div>
    </section>
  );
}
