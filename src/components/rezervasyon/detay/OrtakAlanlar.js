export function DetailField({ icon: Icon, label, value }) {
  return (
    <div className="rounded-xl bg-slate-50 p-4">
      <div className="flex items-center gap-2 text-xs text-slate-500">
        <Icon size={15} />

        {label}
      </div>

      <p className="mt-2 break-words text-sm font-semibold text-slate-800">
        {value === null || value === undefined || value === "" ? "-" : value}
      </p>
    </div>
  );
}

export function SectionTitle({ icon: Icon, children }) {
  return (
    <div className="mb-4 flex items-center gap-2.5">
      <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
        <Icon size={18} />
      </div>

      <h3 className="text-sm font-bold text-slate-900">{children}</h3>
    </div>
  );
}
