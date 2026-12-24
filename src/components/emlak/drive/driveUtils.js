export const MiB = 1024 * 1024;

export const maxBytes = 500 * MiB;

export const maxCount = 99;

export const pageSize = 12;

export const button =
  "inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-45";

export const primary = button + " bg-blue-600 text-white hover:bg-blue-700";

export const secondary =
  button + " border border-slate-200 bg-white text-slate-700 hover:bg-slate-50";

export const input =
  "h-11 min-w-0 w-full rounded-xl border border-slate-200 bg-white pl-10 pr-3 text-sm text-slate-900 outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-50 disabled:bg-slate-50";

export function validFolder(value) {
  try {
    const url = new URL(value);
    return (
      value.length <= 2048 &&
      url.origin === "https://drive.google.com" &&
      !url.username &&
      !url.password &&
      !url.hash &&
      /\/folders\/[\w-]{1,200}\/?$/.test(url.pathname)
    );
  } catch {
    return false;
  }
}

export function formatBytes(bytes) {
  if (bytes < MiB) return Math.ceil(bytes / 1024) + " KiB";
  return (
    (bytes / MiB).toLocaleString("tr-TR", { maximumFractionDigits: 1 }) + " MiB"
  );
}

export function bytesOf(files) {
  return files.reduce((sum, file) => sum + Number(file.boyut), 0);
}
