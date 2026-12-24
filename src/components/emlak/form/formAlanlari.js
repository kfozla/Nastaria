export const inputClass =
  "h-11 w-full rounded-xl border border-slate-200 bg-white px-3.5 text-sm text-slate-800 outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-50";

export function FieldError({ error }) {
  if (!error) return null;
  return <p className="mt-1.5 text-xs text-red-500">{error.message}</p>;
}
