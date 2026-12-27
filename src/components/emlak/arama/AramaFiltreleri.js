import {
  CalendarRange,
  Check,
  House,
  Loader2,
  Waves,
  RotateCcw,
  Search,
  SlidersHorizontal,
} from "lucide-react";
import {
  HAVUZ_KORUNAK_TIPLERI,
  inputClass,
} from "@/components/emlak/arama/aramaVerisi";
import {
  FilterField,
  FilterDropdown,
  FeaturesDropdown,
} from "@/components/emlak/arama/FiltreSecimi";
import { RegionDropdown } from "@/components/emlak/arama/RegionDropdown";

export function AramaFiltreleri({
  handleSearch,
  filters,
  changeFilter,
  bolgeler,
  typeOptions,
  features,
  toggleShortStay,
  optionsError,
  handleReset,
  loading,
}) {
  return (
    <section className="relative rounded-2xl border border-slate-200 bg-white shadow-sm">
      <div className="flex items-center gap-3 border-b border-slate-100 px-5 py-5 sm:px-6">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
          <SlidersHorizontal size={20} />
        </div>

        <div>
          <h2 className="text-sm font-bold text-slate-900">
            Gelişmiş Filtreler
          </h2>

          <p className="mt-1 text-xs text-slate-500">
            Boş bırakılan filtreler uygulanmaz.
          </p>
        </div>
      </div>

      <form onSubmit={handleSearch} className="space-y-5 px-5 py-5 sm:px-6">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <FilterField label="Giriş tarihi" id="giris">
            <input
              id="giris"
              type="date"
              value={filters.giris}
              onChange={(e) => changeFilter("giris", e.target.value)}
              className={inputClass}
            />
          </FilterField>

          <FilterField label="Çıkış tarihi" id="cikis">
            <input
              id="cikis"
              type="date"
              min={filters.giris || undefined}
              value={filters.cikis}
              onChange={(e) => changeFilter("cikis", e.target.value)}
              className={inputClass}
            />
          </FilterField>

          <RegionDropdown
            regions={bolgeler}
            value={filters.bolgeId}
            onChange={(value) => changeFilter("bolgeId", value)}
          />

          <FilterDropdown
            title="Emlak tipi"
            value={filters.emlakTipi}
            placeholder="Tüm tipler"
            options={typeOptions}
            onChange={(value) => changeFilter("emlakTipi", value)}
            icon={House}
          />

          <FilterField label="Minimum kapasite" id="minKapasite">
            <input
              id="minKapasite"
              type="number"
              min="1"
              placeholder="Örn: 6"
              value={filters.minKapasite}
              onChange={(e) => changeFilter("minKapasite", e.target.value)}
              className={inputClass}
            />
          </FilterField>

          <FilterField label="Minimum yatak odası" id="minYatakOdasi">
            <input
              id="minYatakOdasi"
              type="number"
              min="0"
              placeholder="Örn: 3"
              value={filters.minYatakOdasi}
              onChange={(e) => changeFilter("minYatakOdasi", e.target.value)}
              className={inputClass}
            />
          </FilterField>

          <FilterField label="Minimum banyo" id="minBanyo">
            <input
              id="minBanyo"
              type="number"
              min="0"
              placeholder="Örn: 2"
              value={filters.minBanyo}
              onChange={(e) => changeFilter("minBanyo", e.target.value)}
              className={inputClass}
            />
          </FilterField>

          <FilterDropdown
            title="Havuz korunak tipi"
            value={filters.havuzKorunakTipi}
            placeholder="Tüm havuz tipleri"
            options={HAVUZ_KORUNAK_TIPLERI}
            onChange={(value) => changeFilter("havuzKorunakTipi", value)}
            icon={Waves}
          />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="min-w-0 sm:col-span-2">
            <FeaturesDropdown
              features={features}
              selectedIds={filters.ozellikIds}
              onChange={(value) => changeFilter("ozellikIds", value)}
            />
            <p className="mt-2 text-xs text-slate-500">
              Seçilen özelliklerin tümü aranır.
            </p>
          </div>
          <div className="min-w-0 sm:col-span-2">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <FilterField label="En yüksek fiyat (TL)" id="maxFiyat">
                <input
                  id="maxFiyat"
                  type="text"
                  inputMode="decimal"
                  placeholder="Üst sınır yok"
                  value={filters.maxFiyat}
                  aria-describedby="fiyat-aciklama"
                  onChange={(e) => changeFilter("maxFiyat", e.target.value)}
                  className={inputClass}
                />
              </FilterField>
              <fieldset>
                <legend className="mb-2 text-xs font-semibold text-slate-600">
                  Fiyat türü
                </legend>
                <div className="flex h-11 rounded-xl border border-slate-200 bg-slate-50 p-1">
                  {[
                    ["gecelik", "Gecelik"],
                    ["toplam", "Toplam"],
                  ].map(([value, title]) => (
                    <button
                      type="button"
                      key={value}
                      aria-pressed={filters.fiyatTuru === value}
                      onClick={() => changeFilter("fiyatTuru", value)}
                      className={`flex-1 rounded-lg text-xs font-semibold transition ${filters.fiyatTuru === value ? "bg-teal-700 text-white shadow-sm" : "text-slate-600 hover:bg-white"}`}
                    >
                      {title}
                    </button>
                  ))}
                </div>
              </fieldset>
            </div>
            <p
              id="fiyat-aciklama"
              className="mt-2 text-xs leading-5 text-slate-500"
            >
              {filters.fiyatTuru === "gecelik"
                ? "Her gece ayrı değerlendirilir. Temizlik ücreti limite dahil edilmez."
                : "Toplama takvim indirimleri ve varsa temizlik ücreti dahildir. Depozito hariçtir."}
            </p>
          </div>
        </div>

        {/* Kısa süreli konaklama / Boşluk Avcısı */}
        <div className="rounded-2xl border border-amber-200 bg-amber-50/50 p-4 sm:p-5">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-100 text-amber-700">
                <CalendarRange size={20} />
              </div>
              <div>
                <h3 className="text-sm font-bold text-slate-900">
                  Kısa Süreli Konaklama · Boşluk Avcısı
                </h3>
                <p className="mt-1 text-xs leading-5 text-slate-600">
                  Seçilen tarih aralığında iki rezervasyon arasında kalan tam 2,
                  3 veya 4 gecelik boşlukları bul.
                </p>
              </div>
            </div>
            {filters.kisaKonaklamaGeceleri.length > 0 && (
              <button
                type="button"
                onClick={() => changeFilter("kisaKonaklamaGeceleri", [])}
                className="text-xs font-semibold text-amber-800 underline underline-offset-2 hover:text-amber-900"
              >
                Gece seçimini temizle
              </button>
            )}
          </div>
          <div
            className="mt-4 flex flex-wrap gap-2"
            role="group"
            aria-label="Kısa konaklama gece sayısı"
          >
            {[2, 3, 4].map((nights) => {
              const active = filters.kisaKonaklamaGeceleri.includes(nights);
              return (
                <button
                  key={nights}
                  type="button"
                  aria-pressed={active}
                  onClick={() => toggleShortStay(nights)}
                  className={`inline-flex h-10 min-w-28 items-center justify-center gap-2 rounded-xl border px-4 text-sm font-semibold transition ${
                    active
                      ? "border-amber-600 bg-amber-600 text-white shadow-sm"
                      : "border-amber-200 bg-white text-slate-700 hover:border-amber-400 hover:bg-amber-50"
                  }`}
                >
                  {active && <Check size={15} />}
                  {nights} gece
                </button>
              );
            })}
          </div>
          <p className="mt-3 text-xs leading-5 text-slate-500">
            Hiçbiri seçili değilse normal müsaitlik araması yapılır. Kısa
            konaklama modunda tarih alanları arama dönemidir, minimum konaklama
            kuralı kaldırılmaz ve rezervasyon oluşturulmaz.
          </p>
        </div>

        {optionsError && (
          <p className="text-xs text-amber-700">{optionsError}</p>
        )}

        {/* FILTER ACTIONS */}

        <div className="flex flex-wrap justify-end gap-3 border-t border-slate-100 pt-5">
          <button
            type="button"
            onClick={handleReset}
            disabled={loading}
            className="inline-flex h-11 items-center gap-2 rounded-xl border border-slate-200 bg-white px-5 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 disabled:opacity-60"
          >
            <RotateCcw size={16} />
            Temizle
          </button>

          <button
            type="submit"
            disabled={loading}
            className="inline-flex h-11 items-center gap-2 rounded-xl bg-blue-600 px-6 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700 disabled:opacity-60"
          >
            {loading ? (
              <Loader2 size={17} className="animate-spin" />
            ) : (
              <Search size={17} />
            )}
            Ara / Filtrele
          </button>
        </div>
      </form>
    </section>
  );
}
