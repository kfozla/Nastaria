"use client";

import { useState } from "react";
import { RefreshCw } from "lucide-react";
import EmlakCalendar from "@/components/emlak/takvim/emlakCalendar";
import {
  normalizeCalendarEvents,
  todayISO,
  formatCalendarDate,
} from "@/utils/emlakCalendar";
import PeriodImport from "./PeriodImport";
import { secondary, selected, period, validatePeriods } from "./shared";

function getMonth(date) {
  const [year, month] = date.split("-").map(Number);
  return { year, month };
}

export default function CalendarImport({ rows, setRows, prices, onAnalyze }) {
  const [view, setView] = useState(() => getMonth(todayISO()));
  const [message, setMessage] = useState("");
  const events = normalizeCalendarEvents(selected(rows));
  const ranges = selected(prices)
    .filter(
      (item) =>
        item.gecelikFiyat > 0 && item.baslangicTarihi < item.bitisTarihi,
    )
    .map((item) => ({
      id: item.id,
      start: item.baslangicTarihi,
      end: item.bitisTarihi,
      price: Number(item.gecelikFiyat),
    }));

  function addSelection({ start, end }) {
    const item = period({ baslangicTarihi: start, bitisTarihi: end });
    const next = [...rows, item];
    const error = validatePeriods(next, false);
    if (error) {
      setMessage(error);
      return;
    }

    setMessage("");
    setRows(next);
  }

  function remove({ id }) {
    setRows((all) => all.filter((row) => row.id !== id));
    setMessage("");
  }

  function locate(date) {
    setView(getMonth(date));
    document
      .getElementById("calendar-editor")
      ?.scrollIntoView({ block: "start" });
  }

  return (
    <div className="space-y-5">
      <section id="calendar-editor" className="scroll-mt-20 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-bold text-slate-900">Doluluk takvimi</h2>
            <p className="mt-1 text-sm text-slate-500">
              Tarihleri sürükleyerek bloke ekle. Düzenlemek için takvimdeki
              blokeye tıkla.
            </p>
          </div>
          <button type="button" className={secondary} onClick={onAnalyze}>
            <RefreshCw size={16} /> Yalnızca doluluğu getir
          </button>
        </div>
        <p className="rounded-xl bg-amber-50 px-4 py-3 text-sm text-amber-900">
          İlandan alınan tarihler bir kez aktarılır. Boş görünen günlerin
          müsaitliğini ayrıca doğrula.
        </p>
        {message && (
          <p role="alert" className="text-sm text-red-700">
            {message}
          </p>
        )}
        <EmlakCalendar
          year={view.year}
          month={view.month}
          events={events}
          priceRanges={ranges}
          canSelect
          draftMode
          onMonthChange={(year, month) => setView({ year, month })}
          onRangeSelect={addSelection}
          onBlockDelete={remove}
          onEventClick={(event) => document.getElementById(event.id)?.focus()}
        />
        {events.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {events.map((event) => (
              <button
                key={event.id}
                type="button"
                onClick={() => locate(event.start)}
                className="rounded-lg bg-red-50 px-3 py-2 text-xs font-semibold text-red-700"
              >
                {formatCalendarDate(event.start)} →{" "}
                {formatCalendarDate(event.end)}
              </button>
            ))}
          </div>
        )}
      </section>
      <PeriodImport rows={rows} setRows={setRows} onLocate={locate} />
    </div>
  );
}
