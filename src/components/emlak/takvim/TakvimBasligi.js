import {
  ChevronLeft,
  ChevronRight,
  CalendarDays,
  MousePointer2,
} from "lucide-react";
import { getMonthTitle } from "@/utils/emlakCalendar";

export const LEGEND = [
  { label: "Müsait", color: "bg-emerald-500" },
  { label: "Bloke", color: "bg-red-500" },
  { label: "iCal", color: "bg-violet-500" },
  { label: "İndirim", color: "bg-emerald-600" },
];

export function TakvimBasligi({
  draftMode,
  goToday,
  changeMonth,
  year,
  month,
  tapStart,
  resetSelection,
  canSelect,
}) {
  return (
    <div className="space-y-5 border-b border-slate-100 p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="flex items-center gap-2 text-lg font-bold text-slate-900">
            <CalendarDays size={21} className="text-blue-600" />
            {draftMode ? "Takvim önizlemesi" : "Müsaitlik Takvimi"}
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            {draftMode
              ? "Seçtiğin tarihler taslağın kapalı günlerine eklenir."
              : "Boş günleri seçerek bloke veya indirim oluşturun."}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={goToday}
            className="h-10 rounded-xl border border-slate-200 px-4 text-sm font-semibold text-slate-600 hover:bg-slate-50"
          >
            Bugün
          </button>

          <button
            type="button"
            onClick={() => changeMonth(-1)}
            aria-label="Önceki ay"
            className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50"
          >
            <ChevronLeft size={19} />
          </button>

          <div className="min-w-24 text-center text-sm font-bold capitalize text-slate-800 sm:min-w-[130px]">
            {getMonthTitle(year, month)}
          </div>

          <button
            type="button"
            onClick={() => changeMonth(1)}
            aria-label="Sonraki ay"
            className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50"
          >
            <ChevronRight size={19} />
          </button>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-5">
        {(draftMode
          ? [{ label: "Bloke girilmemiş", color: "bg-emerald-500" }, LEGEND[1]]
          : LEGEND
        ).map((item) => (
          <div key={item.label} className="flex items-center gap-2">
            <span className={`h-2.5 w-2.5 rounded-full ${item.color}`} />
            <span className="text-xs font-medium text-slate-600">
              {item.label}
            </span>
          </div>
        ))}
      </div>

      <div className="flex items-center gap-2 text-xs text-slate-500">
        <MousePointer2 size={15} />
        Fareyle sürükle veya telefonda başlangıç ve son geceye dokun.
      </div>

      {tapStart && (
        <div className="rounded-xl bg-blue-50 p-3 text-sm text-blue-700">
          Başlangıç seçildi. Şimdi son geceye dokunun.
          <button
            type="button"
            onClick={resetSelection}
            className="ml-3 font-semibold underline"
          >
            Vazgeç
          </button>
        </div>
      )}

      {!canSelect && (
        <p className="rounded-xl bg-amber-50 p-3 text-xs text-amber-800">
          Yeni takvim işlemi şu anda kullanılamıyor.
        </p>
      )}
    </div>
  );
}
