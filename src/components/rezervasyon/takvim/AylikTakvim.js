import {
  ChevronLeft,
  ChevronRight,
  LogIn,
  LogOut,
  Loader2,
} from "lucide-react";
import { DAYS, monthTitle } from "@/components/rezervasyon/takvim/takvimUtils";

export function AylikTakvim({
  year,
  month,
  goToday,
  changeMonth,
  loading,
  error,
  days,
  calendarCounts,
  selectedDay,
  today,
  setSelectedDay,
}) {
  return (
    <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 p-5">
        <div>
          <h2 className="text-lg font-bold capitalize text-slate-900">
            {monthTitle(year, month)}
          </h2>
          <p className="mt-1 text-xs text-slate-500">
            Giriş ve çıkış detaylarını görmek için güne tıklayın.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={goToday}
            className="h-10 rounded-xl border border-slate-200 px-4 text-sm font-semibold hover:bg-slate-50"
          >
            Bugün
          </button>
          <button
            type="button"
            onClick={() => changeMonth(-1)}
            aria-label="Önceki ay"
            className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 hover:bg-slate-50"
          >
            <ChevronLeft size={18} />
          </button>
          <button
            type="button"
            onClick={() => changeMonth(1)}
            aria-label="Sonraki ay"
            className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 hover:bg-slate-50"
          >
            <ChevronRight size={18} />
          </button>
        </div>
      </div>

      <div className="p-3 sm:p-5">
        <div className="mb-2 grid grid-cols-7 gap-1.5 sm:gap-2">
          {DAYS.map((day) => (
            <div
              key={day}
              className="py-2 text-center text-xs font-bold text-slate-400"
            >
              {day}
            </div>
          ))}
        </div>
        {loading ? (
          <div className="flex min-h-[420px] items-center justify-center gap-3 text-slate-500">
            <Loader2 size={24} className="animate-spin text-blue-600" />
            <span className="text-sm">Takvim yükleniyor...</span>
          </div>
        ) : error ? (
          <div className="flex min-h-[260px] items-center justify-center text-sm text-red-600">
            Takvim verisi alınamadı.
          </div>
        ) : (
          <div className="grid grid-cols-7 gap-1.5 sm:gap-2">
            {days.map((day, index) => {
              if (!day) return <div key={`empty-${index}`} />;
              const counts = calendarCounts[day] ?? { entries: 0, exits: 0 };
              const selected = selectedDay === day;
              const isToday = day === today;
              return (
                <button
                  key={day}
                  type="button"
                  onClick={() => setSelectedDay(day)}
                  aria-pressed={selected}
                  className={`flex min-h-[95px] flex-col rounded-xl border p-1.5 text-left transition sm:min-h-[125px] sm:p-3 ${selected ? "border-blue-500 bg-blue-50 ring-2 ring-blue-100" : "border-slate-100 hover:border-blue-300 hover:bg-slate-50"}`}
                >
                  <span
                    className={`flex h-7 w-7 items-center justify-center rounded-full text-xs font-bold sm:text-sm ${isToday ? "bg-blue-600 text-white" : "text-slate-800"}`}
                  >
                    {Number(day.slice(-2))}
                  </span>
                  <div className="mt-3 w-full space-y-1.5">
                    {counts.entries > 0 && (
                      <div className="flex items-center gap-1 rounded-md bg-blue-100 px-1.5 py-1.5 text-[10px] font-bold text-blue-700 sm:text-xs">
                        <LogIn size={12} className="shrink-0" />
                        <span className="hidden sm:inline">
                          {counts.entries} Giriş
                        </span>
                        <span className="sm:hidden">{counts.entries}</span>
                      </div>
                    )}
                    {counts.exits > 0 && (
                      <div className="flex items-center gap-1 rounded-md bg-amber-100 px-1.5 py-1.5 text-[10px] font-bold text-amber-700 sm:text-xs">
                        <LogOut size={12} className="shrink-0" />
                        <span className="hidden sm:inline">
                          {counts.exits} Çıkış
                        </span>
                        <span className="sm:hidden">{counts.exits}</span>
                      </div>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        )}
        <div className="mt-5 flex flex-wrap items-center gap-5 border-t border-slate-100 pt-4">
          <span className="flex items-center gap-2 text-xs text-slate-600">
            <span className="h-2.5 w-2.5 rounded-full bg-blue-500" />
            Girişler
          </span>
          <span className="flex items-center gap-2 text-xs text-slate-600">
            <span className="h-2.5 w-2.5 rounded-full bg-amber-500" />
            Çıkışlar
          </span>
        </div>
      </div>
    </section>
  );
}
