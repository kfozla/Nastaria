// Sunucu hem tam CDN adresi hem de köke göreli dosya yolu döndürebilir.
export function getMediaUrl(path) {
  if (!path) return "";
  if (/^https?:\/\//i.test(path)) return path;
  const base =
    process.env.NEXT_PUBLIC_MEDIA_URL || process.env.NEXT_PUBLIC_API_URL;
  const relative = "/" + path.replace(/^\/+/, "");
  if (!base || base.startsWith("/")) return relative;
  try {
    return new URL(base).origin + relative;
  } catch {
    return relative;
  }
}
