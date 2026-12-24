import {
  Plus,
  Loader2,
  Search,
  X,
  Check,
  ChevronUp,
  ChevronDown,
  Save,
  House,
} from "lucide-react";
import {
  inputClass,
  getEmlakName,
  makeSlug,
} from "@/components/ayarlar/anasayfa/bolumUtils";

export function BolumEditoru({
  editingId,
  closeEditor,
  saving,
  handleSave,
  form,
  updateForm,
  selectedIds,
  query,
  setQuery,
  searching,
  searchError,
  searchResults,
  addVilla,
  selectedNames,
  moveVilla,
  removeVilla,
}) {
  return (
    <div className="fixed inset-0 z-[200] flex items-center justify-center bg-slate-950/50 p-4">
      <div className="flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-100 p-5">
          <div>
            <h3 className="text-lg font-bold text-slate-900">
              {editingId ? "Bölümü Düzenle" : "Yeni Bölüm"}
            </h3>

            <p className="mt-1 text-xs text-slate-500">
              Anasayfa bölümü ayarları
            </p>
          </div>

          <button
            type="button"
            onClick={closeEditor}
            disabled={saving}
            className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
          >
            <X size={20} />
          </button>
        </div>

        <form
          id="anasayfa-bolum-form"
          onSubmit={handleSave}
          className="space-y-5 overflow-y-auto p-5"
        >
          <div>
            <label className="mb-2 block text-sm font-semibold text-slate-700">
              Bölüm Başlığı *
            </label>

            <input
              required
              value={form.baslik}
              onChange={(e) => {
                const value = e.target.value;
                updateForm("baslik", value);

                if (!editingId) {
                  updateForm("slug", makeSlug(value));
                }
              }}
              className={inputClass}
              placeholder="Örn. Sizin İçin Seçtiklerimiz"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-semibold text-slate-700">
              Slug *
            </label>

            <input
              required
              value={form.slug}
              onChange={(e) => updateForm("slug", makeSlug(e.target.value))}
              className={inputClass}
              placeholder="sizin-icin-sectiklerimiz"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-semibold text-slate-700">
              Açıklama
            </label>

            <textarea
              rows={3}
              value={form.aciklama}
              onChange={(e) => updateForm("aciklama", e.target.value)}
              className="w-full rounded-xl border border-slate-200 p-3 text-sm outline-none focus:border-blue-500"
              placeholder="Bölüm açıklaması..."
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">
                Gösterim Tipi
              </label>

              <select
                value={form.gosterimTipi}
                onChange={(e) =>
                  updateForm("gosterimTipi", Number(e.target.value))
                }
                className={inputClass}
              >
                <option value={0}>Slider</option>
                <option value={1}>Grid</option>
              </select>
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">
                Villa Seçim Tipi
              </label>

              <select
                value={form.secimTipi}
                onChange={(e) =>
                  updateForm("secimTipi", Number(e.target.value))
                }
                className={inputClass}
              >
                <option value={0}>Manuel</option>
                <option value={1}>Son Eklenenler (Otomatik)</option>
              </select>
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">
                Maksimum Villa Sayısı
              </label>

              <input
                type="number"
                min="1"
                max="100"
                value={form.maksimumVillaSayisi}
                onChange={(e) =>
                  updateForm("maksimumVillaSayisi", Number(e.target.value))
                }
                className={inputClass}
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">
                Bölüm Sırası
              </label>

              <input
                type="number"
                min="0"
                value={form.sira}
                onChange={(e) => updateForm("sira", Number(e.target.value))}
                className={inputClass}
              />
            </div>
          </div>

          <label className="flex items-center gap-3 rounded-xl bg-slate-50 p-4">
            <input
              type="checkbox"
              checked={form.aktif}
              onChange={(e) => updateForm("aktif", e.target.checked)}
              className="h-4 w-4 accent-blue-600"
            />

            <span className="text-sm font-semibold text-slate-700">
              Bölüm anasayfada aktif olsun
            </span>
          </label>

          {/* MANUEL VİLLA SEÇİMİ */}
          {Number(form.secimTipi) === 0 && (
            <div className="space-y-4 rounded-xl border border-slate-200 p-4">
              <div className="flex items-center justify-between">
                <h4 className="font-bold text-slate-800">Seçilen Villalar</h4>

                <span className="text-xs text-slate-500">
                  {selectedIds.length} / {form.maksimumVillaSayisi}
                </span>
              </div>

              <div className="relative">
                <Search
                  size={17}
                  className="absolute left-3 top-3.5 text-slate-400"
                />

                <input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Villa adıyla ara..."
                  className={`${inputClass} pl-10`}
                />
              </div>

              {searching && (
                <p className="flex items-center gap-2 text-xs text-slate-500">
                  <Loader2 size={14} className="animate-spin" />
                  Villalar aranıyor...
                </p>
              )}

              {searchError && (
                <p className="text-xs text-red-600">{searchError}</p>
              )}

              {query.trim().length >= 2 && !searching && (
                <div className="max-h-48 space-y-1 overflow-y-auto rounded-lg border border-slate-200 p-2">
                  {searchResults.length === 0 ? (
                    <p className="p-3 text-center text-xs text-slate-500">
                      Villa bulunamadı.
                    </p>
                  ) : (
                    searchResults.map((villa) => {
                      const selected = selectedIds.includes(Number(villa.id));

                      return (
                        <button
                          key={villa.id}
                          type="button"
                          onClick={() => addVilla(villa)}
                          disabled={selected}
                          className="flex w-full items-center justify-between rounded-lg p-3 text-left text-sm hover:bg-blue-50 disabled:opacity-50"
                        >
                          <span>{getEmlakName(villa)}</span>

                          {selected ? (
                            <Check size={17} className="text-emerald-600" />
                          ) : (
                            <Plus size={17} />
                          )}
                        </button>
                      );
                    })
                  )}
                </div>
              )}

              <div className="space-y-2">
                {selectedIds.map((id, index) => (
                  <div
                    key={id}
                    className="flex items-center gap-3 rounded-xl bg-slate-50 p-3"
                  >
                    <span className="text-xs font-bold text-slate-400">
                      {index + 1}.
                    </span>

                    <House size={17} className="text-slate-400" />

                    <span className="min-w-0 flex-1 truncate text-sm font-semibold text-slate-700">
                      {selectedNames[id] ?? `Villa #${id}`}
                    </span>

                    <button
                      type="button"
                      disabled={index === 0}
                      onClick={() => moveVilla(index, -1)}
                      className="p-1 text-slate-500 disabled:opacity-30"
                      title="Yukarı taşı"
                    >
                      <ChevronUp size={17} />
                    </button>

                    <button
                      type="button"
                      disabled={index === selectedIds.length - 1}
                      onClick={() => moveVilla(index, 1)}
                      className="p-1 text-slate-500 disabled:opacity-30"
                      title="Aşağı taşı"
                    >
                      <ChevronDown size={17} />
                    </button>

                    <button
                      type="button"
                      onClick={() => removeVilla(id)}
                      className="p-1 text-red-500"
                      title="Villayı kaldır"
                    >
                      <X size={17} />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </form>

        <div className="flex justify-end gap-3 border-t border-slate-100 p-5">
          <button
            type="button"
            onClick={closeEditor}
            disabled={saving}
            className="h-11 rounded-xl border border-slate-200 px-5 text-sm font-semibold text-slate-600"
          >
            Vazgeç
          </button>

          <button
            type="submit"
            form="anasayfa-bolum-form"
            disabled={saving}
            className="flex h-11 items-center gap-2 rounded-xl bg-blue-600 px-5 text-sm font-semibold text-white disabled:opacity-50"
          >
            {saving ? (
              <Loader2 size={17} className="animate-spin" />
            ) : (
              <Save size={17} />
            )}

            {saving ? "Kaydediliyor..." : "Kaydet"}
          </button>
        </div>
      </div>
    </div>
  );
}
