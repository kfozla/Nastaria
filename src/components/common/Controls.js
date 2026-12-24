import { CheckCircle2, X } from "lucide-react";

export function Notice({ message, onClose }) {
  if (!message) return null;
  return (
    <div
      role="status"
      className="flex items-center gap-3 rounded-xl border border-teal-200 bg-teal-50 px-4 py-3 text-sm font-medium text-teal-900"
    >
      <CheckCircle2 size={18} className="shrink-0" />
      <span className="min-w-0 flex-1 break-words">{message}</span>
      {onClose && (
        <button
          type="button"
          onClick={onClose}
          className="rounded-lg p-1 hover:bg-teal-100"
          aria-label="Bildirimi kapat"
        >
          <X size={17} />
        </button>
      )}
    </div>
  );
}

export function SectionTabs({ items, label, value, onChange, children }) {
  return (
    <nav
      aria-label={label}
      className="flex flex-wrap gap-1 rounded-2xl border border-slate-200 bg-slate-100/80 p-1.5"
    >
      {items.map(({ id, label, Icon, count }) => (
        <button
          key={id}
          type="button"
          aria-pressed={id === value}
          onClick={() => onChange(id)}
          className={
            "inline-flex min-h-11 flex-auto items-center justify-center gap-2 rounded-xl px-3 py-2 text-[13px] font-semibold transition-colors " +
            (id === value
              ? "bg-white text-blue-700 shadow-sm ring-1 ring-blue-200"
              : "text-slate-600 hover:bg-white/70")
          }
        >
          {Icon && <Icon size={17} />}
          {label}
          {count != null && (
            <span className="rounded-md bg-blue-50 px-2 py-0.5 text-xs text-blue-700">
              {count}
            </span>
          )}
        </button>
      ))}
      {children}
    </nav>
  );
}
