import {
  applyDrive,
  getDriveJob,
  linkCalendar,
  syncCalendar,
  transferPeriods,
  uploadLocal,
} from "@/app/services/villaOtomasyon.service";
import { periodPayload, errorText } from "./shared";

// Her görev yalnızca oluşturulmuş emlak üzerinde çalışır.
// Yeniden denemelerde bağlantı ve iş kimlikleri aynı oturumda korunur.
export function buildTasks(id, draft) {
  const tasks = [];

  if (draft.prices.length) {
    tasks.push({
      title: "Fiyat listesi",
      async execute() {
        const payload = periodPayload(draft.prices, true, draft.url);
        const result = await transferPeriods(id, "fiyat", payload);
        return result.eklenenKayit + " fiyat dönemi eklendi.";
      },
    });
  }

  if (draft.ical) {
    let linkId;
    tasks.push({
      title: "iCal bağlantısı",
      async execute() {
        if (!linkId) {
          const link = await linkCalendar(id, draft.ical);
          linkId = link?.id;
          if (!linkId)
            throw new Error(
              "Bağlantı kimliği alınamadı. Takvimi kontrol edin.",
            );
        }
        const result = await syncCalendar(linkId);
        if (result.atlandi)
          throw new Error(
            "Bağlantı kuruldu. İlk eşitleme atlandı, tekrar deneyin.",
          );
        return "Takvim bağlandı. " + result.eklenen + " kayıt eklendi.";
      },
    });
  } else if (draft.blocks.length) {
    tasks.push({
      title: "İlan dolulukları",
      async execute() {
        const payload = periodPayload(draft.blocks, false, draft.url);
        const result = await transferPeriods(id, "bloke", payload);
        return (
          result.eklenen +
          " bloke eklendi. " +
          result.atlanan +
          " kayıt atlandı."
        );
      },
    });
  }

  if (draft.local.length) {
    const sent = new Set();
    tasks.push({
      title: "Yerel fotoğraflar",
      async execute(progress) {
        const errors = [];
        for (const item of draft.local) {
          if (sent.has(item.id)) continue;

          try {
            await uploadLocal(id, item.file);
            sent.add(item.id);
            progress(sent.size + " / " + draft.local.length + " yüklendi");
          } catch (error) {
            errors.push(item.file.name + " — " + errorText(error));
          }
        }
        if (errors.length) throw new Error(errors.join(" · "));
        return sent.size + " fotoğraf yüklendi.";
      },
    });
  }

  if (draft.drive.length) {
    let jobId;
    const task = {
      title: "Google Drive",
      async execute(progress) {
        if (!jobId) {
          const response = await applyDrive(id, {
            driveUrl: draft.driveUrl,
            dosyaIds: draft.drive.map((file) => file.id),
          });
          jobId =
            typeof response === "string"
              ? response
              : (response?.id ?? response?.jobId ?? response?.isId);
          if (!jobId)
            throw new Error(
              "Drive iş kimliği alınamadı. Galeriyi kontrol edin.",
            );
        }

        task.retryLabel = "Durumu yenile";
        for (let attempt = 0; attempt < 120; attempt++) {
          if (task.stopped) return "";
          const job = await getDriveJob(jobId);
          const text =
            job.eklenen +
            " eklendi, " +
            job.atlanan +
            " atlandı, " +
            job.basarisiz +
            " başarısız.";
          if (job.durum === "Tamamlandi") return text;
          if (["KismiBasarili", "Basarisiz"].includes(job.durum)) {
            task.noRetry = true;
            throw new Error(
              text +
                " " +
                (job.hatalar || []).join(" ") +
                " Eksik dosyaları galeriden ekleyin.",
            );
          }
          progress(job.toplam + " fotoğraf işleniyor. " + text);
          await new Promise((resolve) => setTimeout(resolve, 2500));
        }
        throw new Error(
          "Drive aktarımı sunucuda sürebilir. Durumu yeniden kontrol edin.",
        );
      },
    };
    tasks.push(task);
  }
  return tasks;
}
