import apiClient from "@/app/lib/apiClient";

const base = "/fatura";
const timeout = 90000;

export async function read(path, params, signal) {
  const { data } = await apiClient.get(base + path, {
    params,
    signal,
    timeout,
  });
  if (!data || typeof data !== "object")
    throw new Error("Fatura API yanıtı okunamadı.");
  return data;
}

export async function write(path, body, method = "post") {
  // Ağ sorunu halinde kullanıcı önce kayıt durumunu kontrol etmeli.
  const { data } = await apiClient.request({
    method,
    url: base + path,
    data: body,
    timeout,
  });
  return data;
}

export function explanation(error) {
  const body = error?.response?.data;
  if (error?.response?.status === 403)
    return "Bu işlem için yönetici yetkisi gerekiyor.";
  if (error?.response?.status === 401)
    return "Oturum sona erdi. Yeniden giriş yapın.";
  if (typeof body?.message === "string") return body.message;
  if (body?.errors) return Object.values(body.errors).flat().join(" ");
  if (error?.isAxiosError)
    return "Sunucu yanıtı alınamadı. İşlemi tekrarlamadan önce kaydı kontrol edin.";
  return error?.message || "İşlem tamamlanamadı.";
}

export async function checkSettings(cfg, writing = false) {
  const current = await read("/ayarlar");
  if (
    !["Test", "Canli"].includes(cfg.ortam) ||
    !current.aktif ||
    !current.anahtarVar ||
    ["ortam", "satici", "kdv", "faturaSerisi", "arsivSerisi"].some(
      (k) => current[k] !== cfg[k],
    ) ||
    (writing && (!current.yazmaAcik || !cfg.yazmaAcik))
  ) {
    throw new Error(
      "NES ayarları değişti veya işlem kapalı. Sayfayı yeniden yükleyin.",
    );
  }
}

export async function download(path, type, name) {
  const { data } = await apiClient
    .get(base + path + "/" + type, { responseType: "blob", timeout })
    .catch(async (error) => {
      const blob = error.response?.data;
      if (blob instanceof Blob && blob.type.includes("json")) {
        try {
          error.response.data = JSON.parse(await blob.text());
        } catch {
          /* standart hata */
        }
      }
      throw error;
    });
  const start = await data.slice(0, 100).text();
  if (
    !data.size ||
    (type === "pdf"
      ? !start.startsWith("%PDF-")
      : !/^\s*<(?!html|!DOCTYPE html)/i.test(start))
  )
    throw new Error("Dosya biçimi doğrulanamadı.");
  const url = URL.createObjectURL(data);
  const link = document.createElement("a");
  link.href = url;
  link.download = String(name).replace(/[^a-zA-Z0-9_-]/g, "_") + "." + type;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 30000);
}
