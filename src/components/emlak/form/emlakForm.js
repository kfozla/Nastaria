"use client";

import {
  FormDistances,
  SectionNav,
  VillaPreferences,
} from "@/components/tanim/VillaFields";
import { VillaCategories } from "@/components/web/VillaCategories";
import { SeoEditor } from "@/components/seo/SeoEditor";
import { extractList } from "@/utils/apiResponse";
import { inputClass, FieldError } from "@/components/emlak/form/formAlanlari";
import { TemelBilgiler } from "@/components/emlak/form/TemelBilgiler";
import { KonaklamaAlanlari } from "@/components/emlak/form/KonaklamaAlanlari";
import { useEffect, useState, useImperativeHandle, useRef } from "react";
import { useRouter } from "next/navigation";
import { FormProvider, useForm, useWatch, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import RichTextEditor from "@/components/ayarlar/richTextEditor";
import {
  UsersRound,
  FileText,
  ListChecks,
  Waves,
  MapPin,
  ArrowLeft,
  Loader2,
  AlertCircle,
} from "lucide-react";
import FormSection from "./formSection";
import EmlakOzellikSecimi from "./emlakOzellikSecimi";
import HavuzBilgileri from "./havuzBilgileri";
import { emlakSchema } from "@/schemas/emlak.schema";
import { getBolgeler } from "@/app/services/bolge.service";
import { getEmlakOzellikler } from "@/app/services/emlakOzellik.service";
import {
  getEmlakById,
  createEmlak,
  updateEmlak,
} from "@/app/services/emlak.service";
import {
  EMLAK_DEFAULT_VALUES,
  emlakToFormValues,
  buildEmlakPayload,
} from "@/utils/emlakFormMapper";

export default function EmlakForm({
  emlakId = null,
  initialValues,
  onCreate,
  automation,
  assistant,
}) {
  const router = useRouter();
  const isEditMode = emlakId !== null && emlakId !== undefined;
  const [emlakLoading, setEmlakLoading] = useState(isEditMode);
  const [emlakError, setEmlakError] = useState("");
  const [submitError, setSubmitError] = useState("");
  const [bolgeler, setBolgeler] = useState([]);
  const [features, setFeatures] = useState([]);
  const [optionsLoading, setOptionsLoading] = useState(true);
  const [optionsError, setOptionsError] = useState("");
  const methods = useForm({
    resolver: zodResolver(emlakSchema),
    defaultValues: initialValues ?? EMLAK_DEFAULT_VALUES,
    mode: "onTouched",
  });
  const { reset, getValues } = methods;
  const baseline = useRef(initialValues ?? EMLAK_DEFAULT_VALUES);
  const edited = useRef(new Set());

  function rememberInput(event) {
    const name = event.target.name;
    if (name) edited.current.add(name.split(".")[0]);
  }
  const onReady = automation?.onReady ?? assistant?.onReady;
  const onSubmitting = assistant?.onSubmitting;
  const submitting = methods.formState.isSubmitting;

  useEffect(() => {
    onSubmitting?.(submitting);
  }, [submitting, onSubmitting]);

  useEffect(() => {
    onReady?.(!optionsLoading && !optionsError);
  }, [onReady, optionsLoading, optionsError]);

  // Otomasyon dışında normal ekleme ve düzenleme aynı şekilde çalışır.
  useImperativeHandle(
    automation?.formRef ?? assistant?.formRef,
    () => ({
      fill(patch, previousFields = []) {
        const current = getValues();
        const next = { ...current };
        const kept = [];

        // Yeni ilanda bulunmayan eski önerileri temizle, elle girilenleri koru.
        const incoming = { ...patch };
        for (const field of previousFields) {
          if (!(field in patch)) incoming[field] = EMLAK_DEFAULT_VALUES[field];
        }
        for (const [field, value] of Object.entries(incoming)) {
          // Sayı alanları ilk açılışta NaN, boş editör ise <p></p> verebilir.
          const normalize = (input) =>
            input == null || Number.isNaN(input) || input === "<p></p>"
              ? ""
              : input;
          const changed =
            JSON.stringify(normalize(current[field])) !==
            JSON.stringify(normalize(baseline.current[field]));
          if (changed || edited.current.has(field)) {
            if (field in patch) kept.push(field);
            continue;
          }
          next[field] = value;
        }

        baseline.current = { ...baseline.current, ...incoming };
        reset(next);
        return kept;
      },
    }),
    [getValues, reset],
  );
  useEffect(() => {
    if (!isEditMode) return;
    let active = true;
    const loadEmlak = async () => {
      setEmlakLoading(true);
      setEmlakError("");
      try {
        const data = await getEmlakById(emlakId);
        if (!active) return;
        const formValues = emlakToFormValues(data);
        reset(formValues);
      } catch (error) {
        if (!active) return;
        console.error("Emlak yüklenemedi:", error);
        setEmlakError(
          error.response?.data?.message || "Emlak bilgileri yüklenemedi.",
        );
      } finally {
        if (active) {
          setEmlakLoading(false);
        }
      }
    };
    loadEmlak();
    return () => {
      active = false;
    };
  }, [emlakId, isEditMode, reset]);
  const {
    register,
    control,
    setValue,
    formState: { errors, isSubmitting },
  } = methods;
  const selectedIds = useWatch({ control, name: "ozellikIds" }) || [];
  const featuredIds = useWatch({ control, name: "oneCikanOzellikIds" }) || [];
  useEffect(() => {
    let active = true;
    const loadOptions = async () => {
      try {
        const [bolgeData, ozellikData] = await Promise.all([
          getBolgeler(),
          getEmlakOzellikler(),
        ]);
        if (!active) return;
        setBolgeler(extractList(bolgeData));
        setFeatures(extractList(ozellikData));
      } catch (error) {
        if (!active) return;
        console.error("Form seçenekleri yüklenemedi:", error);
        setOptionsError(
          "Bölge, emlak sahibi veya özellik bilgileri yüklenemedi.",
        );
      } finally {
        if (active) setOptionsLoading(false);
      }
    };
    loadOptions();
    return () => {
      active = false;
    };
  }, []);
  const onSubmit = async (values) => {
    if (assistant?.busy) return;
    setSubmitError("");
    try {
      const payload = buildEmlakPayload(values);
      if (!isEditMode && onCreate) {
        await onCreate(payload);
        return;
      }
      if (isEditMode) {
        await updateEmlak(emlakId, payload);
      } else {
        await createEmlak(payload);
      }
      router.push("/emlaklar");
    } catch (error) {
      const data = error.response?.data;
      if (data?.errors) {
        const messages = Object.entries(data.errors).flatMap(
          ([field, errors]) =>
            (Array.isArray(errors) ? errors : [errors]).map(
              (message) => `${field}: ${message}`,
            ),
        );
        setSubmitError(messages.join(" | "));
      } else {
        setSubmitError(
          data?.message ||
            data?.title ||
            "Emlak kaydedilirken bir hata oluştu.",
        );
      }
    }
  };
  if (optionsLoading) {
    return (
      <div className="flex min-h-[350px] flex-col items-center justify-center gap-3 rounded-2xl border border-slate-200 bg-white">
        <Loader2 size={30} className="animate-spin text-blue-600" />
        <p className="text-sm text-slate-500">Form bilgileri yükleniyor...</p>
      </div>
    );
  }
  if (optionsError) {
    return (
      <div className="rounded-2xl border border-red-200 bg-white p-6">
        <p className="text-sm text-red-600">{optionsError}</p>
        <button
          type="button"
          onClick={() => window.location.reload()}
          className="mt-4 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white"
        >
          Tekrar Dene
        </button>
      </div>
    );
  }
  if (isEditMode && emlakLoading) {
    return (
      <div className="flex min-h-[400px] flex-col items-center justify-center gap-3 rounded-2xl border border-slate-200 bg-white">
        <Loader2 size={30} className="animate-spin text-blue-600" />
        <p className="text-sm text-slate-500">Emlak bilgileri yükleniyor...</p>
      </div>
    );
  }
  if (isEditMode && emlakError) {
    return (
      <div
        role="alert"
        className="flex items-center gap-3 rounded-xl border border-red-200 bg-red-50 p-5 text-sm text-red-600"
      >
        <AlertCircle size={20} />
        {emlakError}
      </div>
    );
  }
  return (
    <FormProvider {...methods}>
      <div className="grid min-w-0 items-start gap-4 2xl:grid-cols-[minmax(0,1fr)_174px]">
        <SectionNav />
        <form
          id={automation?.id}
          onChangeCapture={automation || assistant ? rememberInput : undefined}
          onSubmit={methods.handleSubmit(onSubmit, automation?.onInvalid)}
          noValidate
          className="min-w-0 space-y-6"
        >
          {/* TEMEL BİLGİLER */}
          <TemelBilgiler
            register={register}
            errors={errors}
            automation={automation}
            assistant={assistant}
            control={control}
            isSubmitting={isSubmitting}
            bolgeler={bolgeler}
          />
          {/* KAPASİTE */}
          <FormSection
            icon={UsersRound}
            id="villa-kapasite"
            title="Kapasite ve Oda Bilgileri"
            description="Misafir kapasitesi ve oda sayıları"
          >
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {[
                ["kapasite", "Kişi Kapasitesi", 1],
                ["yatakOdasiSayisi", "Yatak Odası", 0],
                ["banyoSayisi", "Banyo Sayısı", 0],
                ["otoparkSayisi", "Otopark Kapasitesi (Araç)", 0],
              ].map(([name, label, min]) => (
                <div key={name}>
                  <label
                    htmlFor={name}
                    className="mb-2 block text-sm font-semibold text-slate-700"
                  >
                    {label}
                  </label>
                  <input
                    id={name}
                    type="number"
                    min={min}
                    step="1"
                    placeholder="0"
                    {...register(name, {
                      valueAsNumber: true,
                    })}
                    className={inputClass}
                  />
                  <FieldError error={errors[name]} />
                </div>
              ))}
            </div>
          </FormSection>
          {/* AÇIKLAMALAR */}
          <FormSection
            icon={FileText}
            id="villa-aciklama"
            title="Açıklamalar"
            description="Emlak hakkında detaylı ve biçimlendirilmiş bilgiler"
          >
            <div className="space-y-6">
              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Emlak Açıklaması
                </label>
                <Controller
                  name="aciklama"
                  control={control}
                  render={({ field }) => (
                    <RichTextEditor
                      value={field.value ?? ""}
                      onChange={field.onChange}
                    />
                  )}
                />
                <FieldError error={errors.aciklama} />
              </div>
              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Genel Bilgiler
                </label>
                <Controller
                  name="genelBilgiler"
                  control={control}
                  render={({ field }) => (
                    <RichTextEditor
                      value={field.value ?? ""}
                      onChange={field.onChange}
                    />
                  )}
                />
                <FieldError error={errors.genelBilgiler} />
              </div>
            </div>
          </FormSection>
          {/* KONAKLAMA KOŞULLARI */}
          <KonaklamaAlanlari register={register} errors={errors} />
          {/* ÖZELLİKLER */}
          <FormSection
            icon={ListChecks}
            id="villa-ozellik"
            title="Emlak Özellikleri"
            description="Genel ve öne çıkan emlak özellikleri"
          >
            <EmlakOzellikSecimi
              features={features}
              selectedIds={selectedIds}
              featuredIds={featuredIds}
              onSelectedChange={(ids) =>
                setValue("ozellikIds", ids, {
                  shouldValidate: true,
                  shouldDirty: true,
                })
              }
              onFeaturedChange={(ids) =>
                setValue("oneCikanOzellikIds", ids, {
                  shouldValidate: true,
                  shouldDirty: true,
                })
              }
            />
            <FieldError error={errors.oneCikanOzellikIds} />
          </FormSection>
          {/* HAVUZ */}
          <FormSection
            icon={Waves}
            id="villa-havuz"
            title="Havuz Bilgileri"
            description="Bir veya daha fazla havuz tanımlayın"
          >
            <HavuzBilgileri />
          </FormSection>
          {/* KONUM */}
          <FormSection
            icon={MapPin}
            id="villa-konum"
            title="Konum"
            description="Emlağın coğrafi koordinatları"
          >
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="latitude"
                  className="mb-2 block text-sm font-semibold text-slate-700"
                >
                  Enlem (Latitude)
                </label>
                <input
                  id="latitude"
                  type="number"
                  step="any"
                  placeholder="36.2667"
                  {...register("latitude")}
                  className={inputClass}
                />
                <FieldError error={errors.latitude} />
              </div>
              <div>
                <label
                  htmlFor="longitude"
                  className="mb-2 block text-sm font-semibold text-slate-700"
                >
                  Boylam (Longitude)
                </label>
                <input
                  id="longitude"
                  type="number"
                  step="any"
                  placeholder="29.4167"
                  {...register("longitude")}
                  className={inputClass}
                />
                <FieldError error={errors.longitude} />
              </div>
            </div>
            <p className="mt-4 text-xs leading-5 text-slate-500">
              Koordinatları Google Maps üzerinden alabilirsiniz. İki alanı da
              boş bırakabilirsiniz.
            </p>
            <FormDistances />
          </FormSection>
          <VillaPreferences editing={isEditMode} />
          <VillaCategories id={emlakId} />
          <SeoEditor emlakId={emlakId} />
          {automation && submitError && (
            <p role="alert" className="text-red-700">
              {submitError}
            </p>
          )}
          {!automation && (
            <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:px-6">
              <button
                type="button"
                onClick={() => router.push("/emlaklar")}
                disabled={isSubmitting}
                className="inline-flex h-11 items-center gap-2 rounded-xl border border-slate-200 px-4 text-sm font-semibold text-slate-600 hover:bg-slate-50 disabled:opacity-50"
              >
                <ArrowLeft size={18} />
                Vazgeç
              </button>
              {submitError && (
                <div
                  role="alert"
                  className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-600"
                >
                  {submitError}
                </div>
              )}
              <button
                type="submit"
                disabled={methods.formState.isSubmitting || assistant?.busy}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:opacity-50"
              >
                {methods.formState.isSubmitting ? (
                  <Loader2 size={18} className="animate-spin" />
                ) : null}
                {methods.formState.isSubmitting
                  ? "Kaydediliyor..."
                  : isEditMode
                    ? "Değişiklikleri Kaydet"
                    : "Emlak Oluştur"}
              </button>
            </div>
          )}
        </form>
      </div>
    </FormProvider>
  );
}
