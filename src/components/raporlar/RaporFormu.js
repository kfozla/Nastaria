import { BarChart3, Loader2 } from "lucide-react";
import {
  inputClass,
  primaryButton,
  secondaryButton,
  Section,
} from "@/components/raporlar/reportUI";
import { months } from "@/components/raporlar/reportUtils";
import { rangeFor, defaultYear } from "@/components/raporlar/raporAraligi";

export function RaporFormu({
  handleCreate,
  choosePreset,
  preset,
  year,
  updateYear,
  month,
  updateMonth,
  range,
  setRange,
  setPreset,
  title,
  setTitle,
  emlakId,
  setEmlakId,
  bolgeId,
  setBolgeId,
  setYear,
  creating,
}) {
  return (
    <form onSubmit={handleCreate} className="space-y-4">
      <Section
        title="Yeni Rapor Oluştur"
        description="Bütün finansal ve operasyonel bölümler tek bir kapsamlı rapora eklenir. Rapor ayrıca geçmişe kaydedilir."
      >
        <div className="space-y-4">
          <div>
            <label className="mb-2 block text-sm font-semibold text-slate-700">
              Rapor dönemi
            </label>
            <div className="flex flex-wrap gap-2">
              {[
                ["year", "Yıllık"],
                ["season", "Yaz Sezonu (May–Eki)"],
                ["month", "Aylık"],
                ["custom", "Özel Aralık"],
              ].map(([key, label]) => (
                <button
                  type="button"
                  key={key}
                  onClick={() => choosePreset(key)}
                  className={`${preset === key ? "border-blue-600 bg-blue-50 text-blue-700" : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"} rounded-xl border px-3 py-2 text-sm font-semibold`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {preset !== "custom" && (
              <label className="block text-xs font-semibold text-slate-600">
                Yıl
                <select
                  value={year}
                  onChange={(e) => updateYear(e.target.value)}
                  className={`${inputClass} mt-1.5`}
                >
                  {Array.from(
                    { length: 11 },
                    (_, i) => defaultYear() + 1 - i,
                  ).map((y) => (
                    <option key={y} value={y}>
                      {y}
                    </option>
                  ))}
                </select>
              </label>
            )}
            {preset === "month" && (
              <label className="block text-xs font-semibold text-slate-600">
                Ay
                <select
                  value={month}
                  onChange={(e) => updateMonth(e.target.value)}
                  className={`${inputClass} mt-1.5`}
                >
                  {months.map((m, i) => (
                    <option key={m} value={i + 1}>
                      {m}
                    </option>
                  ))}
                </select>
              </label>
            )}
            <label className="block text-xs font-semibold text-slate-600">
              Başlangıç tarihi
              <input
                type="date"
                required
                value={range.start}
                onChange={(e) => {
                  setRange((old) => ({ ...old, start: e.target.value }));
                  setPreset("custom");
                }}
                className={`${inputClass} mt-1.5`}
              />
            </label>
            <label className="block text-xs font-semibold text-slate-600">
              Bitiş tarihi (dahil)
              <input
                type="date"
                required
                value={range.end}
                min={range.start}
                onChange={(e) => {
                  setRange((old) => ({ ...old, end: e.target.value }));
                  setPreset("custom");
                }}
                className={`${inputClass} mt-1.5`}
              />
            </label>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            <label className="block text-xs font-semibold text-slate-600">
              Rapor Adı
              <input
                className={`${inputClass} mt-1.5`}
                maxLength={150}
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="2026 Yıllık Rapor"
              />
            </label>
            <label className="block text-xs font-semibold text-slate-600">
              Villa ID (isteğe bağlı)
              <input
                className={`${inputClass} mt-1.5`}
                type="number"
                min="1"
                step="1"
                placeholder="Tüm villalar"
                value={emlakId}
                onChange={(e) => setEmlakId(e.target.value)}
              />
            </label>
            <label className="block text-xs font-semibold text-slate-600">
              Bölge ID (isteğe bağlı)
              <input
                className={`${inputClass} mt-1.5`}
                type="number"
                min="1"
                step="1"
                placeholder="Tüm bölgeler"
                value={bolgeId}
                onChange={(e) => setBolgeId(e.target.value)}
              />
            </label>
          </div>
          {(emlakId || bolgeId) && (
            <p className="rounded-xl bg-amber-50 p-3 text-xs text-amber-800">
              Villa veya bölge filtresinde ortak ofis giderleri keyfi
              dağıtılmadığından backend bu giderleri hariç tutar. Filtreli
              faaliyet kârı tüm işletmenin net kârı değildir.
            </p>
          )}
          <p className="rounded-xl bg-slate-50 p-3 text-xs leading-5 text-slate-600">
            Kiralama hacmi yalnızca <strong>Onaylandi / Tamamlandi</strong>{" "}
            rezervasyonların rapor oluşturma anına kadar gerçekleşmiş gecelerini
            içerir. Gelecek rezervasyonlar ayrıca gösterilir. Başlangıç ve bitiş
            tarihleri ekranda dahildir.
          </p>
          <div className="flex flex-wrap justify-end gap-2">
            <button
              type="reset"
              onClick={() => {
                const y = defaultYear();
                setYear(y);
                setPreset("year");
                setRange(rangeFor("year", y));
                setTitle(`${y} Yıllık İşletme Raporu`);
                setEmlakId("");
                setBolgeId("");
              }}
              className={secondaryButton}
            >
              Sıfırla
            </button>
            <button type="submit" disabled={creating} className={primaryButton}>
              {creating ? (
                <Loader2 size={17} className="animate-spin" />
              ) : (
                <BarChart3 size={17} />
              )}{" "}
              {creating ? "Rapor hazırlanıyor..." : "Rapor Oluştur ve Kaydet"}
            </button>
          </div>
        </div>
      </Section>
    </form>
  );
}
