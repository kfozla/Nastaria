// React geliştirme modunda bir etkiyi hemen kaldırıp yeniden kurabilir.
// İlk kurulum iptal olursa ağ isteği başlamaz. Başladıysa kendi temizliği çalışır.
export function scheduleRequest(start) {
  let cancelled = false;
  let cleanup;
  queueMicrotask(() => {
    if (!cancelled) cleanup = start();
  });
  return () => {
    cancelled = true;
    if (typeof cleanup === "function") cleanup();
  };
}
