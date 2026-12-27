export default function VillaListSkeleton({ label }) {
  return (
    <div
      role="status"
      className="divide-y divide-slate-100 motion-safe:animate-pulse"
    >
      <span className="sr-only">{label}</span>
      {Array.from({ length: 5 }, (_, index) => (
        <div
          key={index}
          aria-hidden="true"
          className="flex items-center gap-4 px-5 py-4"
        >
          <div className="h-16 w-[88px] shrink-0 rounded-xl bg-slate-100" />
          <div className="flex-1 space-y-2">
            <div className="h-3 w-2/3 max-w-40 rounded bg-slate-100" />
            <div className="h-2 w-1/2 max-w-24 rounded bg-slate-100" />
          </div>
          <div className="hidden h-3 w-1/5 rounded bg-slate-100 md:block" />
          <div className="hidden h-7 w-20 rounded-full bg-slate-100 sm:block" />
        </div>
      ))}
    </div>
  );
}
