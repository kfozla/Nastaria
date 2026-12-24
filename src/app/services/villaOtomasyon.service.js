import apiClient from "@/app/lib/apiClient";
import { createEmlak } from "@/app/services/emlak.service";
import { createEmlakIcalBaglanti } from "@/app/services/emlakIcal.service";

const base = "/villa-otomasyon";

async function post(path, payload, timeout = 60000, signal) {
  const response = await apiClient.post(base + path, payload, {
    timeout,
    signal,
  });
  return response.data;
}

export const analyzeVilla = (payload, signal) =>
  post("/web/analiz", payload, 300000, signal);

export const createVilla = (payload) => post("/emlak", payload);

export async function saveDraft(emlak, url) {
  const data = { ...emlak, yayinda: false };
  const result = url
    ? await createVilla({ emlak: data, kaynakUrl: url })
    : await createEmlak(data);
  const id = Number(
    result?.emlakId ?? result?.id ?? result?.emlak?.id ?? result,
  );

  if (!Number.isSafeInteger(id) || id <= 0) {
    throw new Error(
      "Villa kimliği alınamadı. Yeniden oluşturmadan önce emlak listesini kontrol edin.",
    );
  }
  return id;
}

export const previewPeriods = (id, type, payload) =>
  post(`/emlak/${id}/${type}/onizleme`, payload);

export const applyPeriods = (id, type, payload) =>
  post(`/emlak/${id}/${type}/uygula`, payload);

export async function transferPeriods(id, type, payload) {
  const { plan, onizlemeToken } = await previewPeriods(id, type, payload);
  if (!plan || !onizlemeToken) throw new Error("Aktarım planı alınamadı.");

  const rows = type === "fiyat" ? plan.yeni : plan.donemler;
  if (!Array.isArray(rows)) throw new Error("Dönem listesi alınamadı.");
  if (type === "fiyat" && (plan.atlanan?.length || plan.silinecekIds?.length)) {
    throw new Error(
      "Mevcut fiyatlarla çakışma var. Villa takviminden inceleyin.",
    );
  }
  if (
    type === "bloke" &&
    rows.some((row) => row.cakisma && !row.zatenAktarilmis)
  ) {
    throw new Error(
      "Mevcut bir rezervasyon veya bloke ile çakışma var. Takvimi inceleyin.",
    );
  }

  return applyPeriods(id, type, { ...payload, onizlemeToken });
}

export const linkCalendar = (emlakId, icalUrl) =>
  createEmlakIcalBaglanti({ emlakId, icalUrl, ad: "Villa takvimi" });

export async function syncCalendar(id) {
  const response = await apiClient.post(`/EmlakIcal/${id}/sync`, null, {
    timeout: 60000,
  });
  return response.data;
}

export const previewDrive = (driveUrl, signal) =>
  post("/drive/onizleme", { driveUrl }, 90000, signal);

export const applyDrive = (id, payload) =>
  post(`/emlak/${id}/drive/aktar`, payload);

export async function getDriveJob(id, signal) {
  return (await apiClient.get(`${base}/drive/is/${id}`, { signal })).data;
}

export async function uploadLocal(id, file) {
  const data = new FormData();
  data.append("Files", file);
  return (
    await apiClient.post(`/Emlak/${id}/fotograflar`, data, { timeout: 120000 })
  ).data;
}

export async function getVillaSources(id, signal) {
  const response = await apiClient.get(`${base}/emlak/${id}/kaynaklar`, {
    signal,
  });
  return response.data;
}
