import BolgeSearch from "@/components/bolge/bolgeSearch";
import { House } from "lucide-react";
import FormSection from "@/components/emlak/form/formSection";
import { EMLAK_TIPLERI } from "@/constants/emlak";
import EmlakSahibiSearch from "@/components/emlak/emlakSahibiSearch";
import { inputClass, FieldError } from "@/components/emlak/form/formAlanlari";

export function TemelBilgiler({
  register,
  errors,
  automation,
  assistant,
  control,
  isSubmitting,
  bolgeler,
}) {
  return (
    <FormSection
      id="villa-temel"
      icon={House}
      title="Temel Bilgiler"
      description="Emlağın kimlik ve sahiplik bilgileri"
    >
      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        <div className="md:col-span-2">
          <label
            htmlFor="emlakAdi"
            className="mb-2 block text-sm font-semibold text-slate-700"
          >
            Emlak Adı <span className="text-red-500">*</span>
          </label>
          <input
            id="emlakAdi"
            type="text"
            placeholder="Örn. Villa Deniz"
            {...register("emlakAdi")}
            className={inputClass}
          />
          <FieldError error={errors.emlakAdi} />
        </div>
        <div>
          <label
            htmlFor="emlakTipi"
            className="mb-2 block text-sm font-semibold text-slate-700"
          >
            Emlak Tipi <span className="text-red-500">*</span>
          </label>
          <select
            id="emlakTipi"
            defaultValue=""
            {...register("emlakTipi", {
              valueAsNumber: true,
            })}
            className={inputClass}
          >
            <option value="">Emlak tipi seçiniz</option>
            {Object.entries(EMLAK_TIPLERI).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
          <FieldError error={errors.emlakTipi} />
        </div>
        {/* Emlak Sahibi */}
        <div>
          <label className="mb-2 block text-sm font-semibold text-slate-700">
            Emlak Sahibi{" "}
            {!automation && !assistant && (
              <span className="text-red-500">*</span>
            )}
          </label>
          <EmlakSahibiSearch
            control={control}
            name="emlakSahibiId"
            error={errors.emlakSahibiId}
            disabled={isSubmitting}
          />
        </div>
        <div className="relative ">
          <label className="mb-2 block text-sm font-semibold text-slate-700">
            Bölge <span className="text-red-500">*</span>
          </label>
          <BolgeSearch
            control={control}
            name="bolgeId"
            bolgeler={bolgeler}
            disabled={isSubmitting}
            placeholder="Emlak bölgesini seçiniz..."
          />
          <p className="mt-1.5 text-xs text-slate-500">
            Emlağın bulunduğu il, ilçe veya alt bölgeyi seçiniz.
          </p>
        </div>
        <div className="md:col-span-2">
          <label
            htmlFor="belgeNo"
            className="mb-2 block text-sm font-semibold text-slate-700"
          >
            Turizm Amaçlı Kiralama İzin Belge Numarası
          </label>
          <input
            id="belgeNo"
            type="text"
            maxLength={100}
            placeholder="İzin belge numarasını giriniz"
            {...register("belgeNo")}
            className={inputClass}
          />
          <p className="mt-1.5 text-xs text-slate-500">
            İzin belgesindeki numarayı olduğu gibi giriniz.
          </p>
          <FieldError error={errors.belgeNo} />
        </div>
      </div>
    </FormSection>
  );
}
