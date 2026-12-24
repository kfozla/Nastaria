"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import EmlakForm from "@/components/emlak/form/emlakForm";
import ListingAssistant, {
  Feedback,
  Warnings,
} from "@/components/emlak/asistan/ListingAssistant";
import PageHeading from "@/components/emlak/asistan/PageHeading";
import { formPatch } from "@/components/emlak/otomasyon/shared";
import { createVilla } from "@/app/services/villaOtomasyon.service";

export default function YeniEmlakPage() {
  const router = useRouter();
  const formRef = useRef(null);
  const [ready, setReady] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [busy, setBusy] = useState(false);
  const [report, setReport] = useState(null);
  const [link, setLink] = useState(true);

  function fill(data, url) {
    if (!data.bilgiler || !formRef.current)
      throw new Error("İlan bilgileri alınamadı. Formu elle doldurabilirsin.");
    const patch = formPatch(data);
    // Sahip ve komisyon yalnızca panelden belirlenir.
    delete patch.emlakSahibiId;
    delete patch.komisyonOrani;
    const fields = Object.keys(patch);
    if (!fields.length)
      throw new Error(
        "İlanda doldurulabilecek alan bulunamadı. Mevcut form korundu.",
      );
    const kept = formRef.current.fill(patch, report?.fields);
    const notes = [...data.uyarilar];
    if (!data.bolgeId) notes.unshift("Bölge eşleşmedi. Formdan bölge seç.");
    if (data.bilgiler.havuzlar?.some((x) => !x.en || !x.boy || !x.derinlik))
      notes.unshift(
        "Eksik havuz ölçülerini tamamla veya ilgili havuzu kaldır.",
      );
    setReport({
      url,
      fields,
      kept: kept.length,
      count: fields.length - kept.length,
      notes,
      unmatched: data.eslesmeyenOzellikler || [],
    });
    setLink(fields.length > kept.length);
  }

  async function saveWithSource(emlak) {
    await createVilla({
      emlak: { ...emlak, yayinda: false },
      kaynakUrl: report.url,
    });
    router.push("/emlaklar");
  }

  return (
    <div className="mx-auto w-full min-w-0 max-w-6xl space-y-5 pb-10">
      <PageHeading />
      <ListingAssistant
        mode="info"
        disabled={!ready || submitting}
        onResult={fill}
        onBusy={setBusy}
        canReplace={(url) =>
          !report ||
          url === report.url ||
          window.confirm(
            "Başka bir ilan seçtin. Önceki öneriler yenilenecek, elle düzenlediğin alanlar korunacak. Devam edilsin mi?",
          )
        }
      >
        {report && (
          <>
            <Feedback>
              <strong>{report.count} alan dolduruldu.</strong>{" "}
              {report.kept > 0 &&
                report.kept + " elle düzenlenen alan korundu. "}
              Kaydetmeden önce bilgileri gözden geçir.
            </Feedback>
            <Warnings items={report.notes} unmatched={report.unmatched} />
            <label className="flex items-start gap-2 text-sm text-slate-700">
              <input
                type="checkbox"
                className="mt-0.5 size-4 shrink-0 accent-blue-600"
                disabled={submitting || busy}
                checked={link}
                onChange={(e) => setLink(e.target.checked)}
              />
              <span className="min-w-0">
                İlan bağlantısını taslakla kaydet ve takvimde öner
                <span className="mt-1 block break-all text-xs text-slate-500">
                  {report.url}
                </span>
              </span>
            </label>
          </>
        )}
      </ListingAssistant>
      <EmlakForm
        assistant={{
          formRef,
          onReady: setReady,
          onSubmitting: setSubmitting,
          busy,
        }}
        onCreate={report && link ? saveWithSource : undefined}
      />
    </div>
  );
}
