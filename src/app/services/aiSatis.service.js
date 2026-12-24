import apiClient from "@/app/lib/apiClient";

const base = "/ai-satis";
const read = async (path, signal) =>
  (await apiClient.get(base + path, { signal })).data;
const write = async (path, payload) =>
  (await apiClient.put(base + path, payload)).data;

export const settingsQuery = {
  queryKey: ["ai-satis", "ayarlar"],
  queryFn: ({ signal }) => read("/ayarlar", signal),
  staleTime: 15000,
  retry: false,
};
export const getSummary = (days, signal) => read("/ozet?gun=" + days, signal);
export const updateSettings = (data) => write("/ayarlar", data);
export const simulate = async (data, signal) =>
  (await apiClient.post(base + "/test", data, { signal, timeout: 120000 }))
    .data;

export function chatKey(conversation) {
  return (
    (conversation.platform === "whatsapp" ? "wa" : "ig") +
    ":" +
    conversation.conversationId
  );
}
function chatPath(conversation) {
  return "/sohbet/" + chatKey(conversation).replace(":", "/");
}
export const getChat = (conversation, signal) =>
  read(chatPath(conversation), signal);
export const takeOver = (conversation, manuel) =>
  write(chatPath(conversation) + "/devir", { manuel });
export function salesError(error) {
  const response = error?.response;
  if (response?.status === 403)
    return "Bu işlem için yönetici yetkisi gerekiyor.";
  if (response?.status === 404)
    return "Asistan veya sohbet bulunamadı. API sürümünü ve bağlı hesabı kontrol edin.";
  if (error?.code === "ECONNABORTED")
    return "İstek zaman aşımına uğradı. İşlem durumunu yenileyin.";
  const body = response?.data;
  if (body?.errors) return Object.values(body.errors).flat().join(" ");
  if (typeof body === "string" && body && !body.includes("<"))
    return body.slice(0, 350);
  return (
    body?.message ||
    body?.title ||
    "Asistan servisine ulaşılamadı. Bağlantıyı kontrol edin."
  );
}
