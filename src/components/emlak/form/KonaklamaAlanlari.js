import { Clock3, Percent } from "lucide-react";
import FormSection from "@/components/emlak/form/formSection";
import { inputClass, FieldError } from "@/components/emlak/form/formAlanlari";

export function KonaklamaAlanlari({ register, errors }) {
  return (
    <FormSection
      id="villa-konaklama"
      icon={Clock3}
      title="Konaklama Koşulları ve Ek Ücretler"
      description="Giriş/çıkış saatleri, minimum gece ve ek bedeller"
    >
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
        <div>
          <label
            htmlFor="girisSaati"
            className="mb-2 block text-sm font-semibold text-slate-700"
          >
            Giriş Saati
          </label>
          <input
            id="girisSaati"
            type="time"
            step="60"
            {...register("girisSaati")}
            className={inputClass}
          />
          <FieldError error={errors.girisSaati} />
        </div>
        <div>
          <label
            htmlFor="cikisSaati"
            className="mb-2 block text-sm font-semibold text-slate-700"
          >
            Çıkış Saati
          </label>
          <input
            id="cikisSaati"
            type="time"
            step="60"
            {...register("cikisSaati")}
            className={inputClass}
          />
          <FieldError error={errors.cikisSaati} />
        </div>
        <div>
          <label
            htmlFor="minimumKonaklamaSuresi"
            className="mb-2 block text-sm font-semibold text-slate-700"
          >
            Minimum Konaklama (Gece)
          </label>
          <input
            id="minimumKonaklamaSuresi"
            type="number"
            min="1"
            max="365"
            step="1"
            {...register("minimumKonaklamaSuresi", { valueAsNumber: true })}
            className={inputClass}
          />
          <FieldError error={errors.minimumKonaklamaSuresi} />
        </div>
        <div>
          <label
            htmlFor="hasarDepozitosu"
            className="mb-2 block text-sm font-semibold text-slate-700"
          >
            Hasar Depozitosu (TL)
          </label>
          <input
            id="hasarDepozitosu"
            type="number"
            min="0"
            step="0.01"
            {...register("hasarDepozitosu", { valueAsNumber: true })}
            className={inputClass}
          />
          <FieldError error={errors.hasarDepozitosu} />
        </div>
        <div>
          <label
            htmlFor="temizlikUcreti"
            className="mb-2 block text-sm font-semibold text-slate-700"
          >
            Temizlik Ücreti (TL)
          </label>
          <input
            id="temizlikUcreti"
            type="number"
            min="0"
            step="0.01"
            {...register("temizlikUcreti", { valueAsNumber: true })}
            className={inputClass}
          />
          <FieldError error={errors.temizlikUcreti} />
        </div>
        <div>
          <label
            htmlFor="minimumKonaklamaTemizlik"
            className="mb-2 block text-sm font-semibold text-slate-700"
          >
            Temizlik Ücreti Gece Sınırı
          </label>
          <input
            id="minimumKonaklamaTemizlik"
            type="number"
            min="0"
            max="365"
            step="1"
            {...register("minimumKonaklamaTemizlik", {
              valueAsNumber: true,
            })}
            className={inputClass}
          />
          <p className="mt-1.5 text-xs text-slate-500">
            Bu gece sayısının altındaki konaklamalarda temizlik ücreti alınır. 0
            girilirse uygulanmaz.
          </p>
          <FieldError error={errors.minimumKonaklamaTemizlik} />
        </div>
        {/* ACENTE KOMİSYON ORANI */}
        <div>
          <label
            htmlFor="komisyonOrani"
            className="mb-2 block text-sm font-semibold text-slate-700"
          >
            Acente Komisyon Oranı (%)
          </label>
          <div className="relative">
            <input
              id="komisyonOrani"
              type="number"
              min="0"
              max="100"
              step="0.01"
              placeholder="Örn: 15"
              {...register("komisyonOrani", { valueAsNumber: true })}
              className={`${inputClass} pr-12`}
            />
            <Percent
              size={15}
              className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-slate-400"
            />
          </div>
          <p className="mt-1.5 text-xs leading-5 text-slate-500">
            Yeni rezervasyonlarda komisyon tutarı bu oranla hesaplanır. Mevcut
            rezervasyonlar etkilenmez.
          </p>
          <FieldError error={errors.komisyonOrani} />
        </div>
      </div>
      <p className="mt-4 text-xs leading-5 text-slate-500">
        Hasar depozitosu iade edilebilir teminat olarak değerlendirilmelidir.
        Temizlik ücretinin rezervasyon toplamına eklenmesi ayrıca backend
        rezervasyon kurallarına bağlanmalıdır.
      </p>
    </FormSection>
  );
}
