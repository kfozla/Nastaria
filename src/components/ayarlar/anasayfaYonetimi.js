"use client";

import { useSearchResults } from "@/hooks/useSearchResults";
import { scheduleRequest } from "@/utils/scheduleRequest";
import { BolumSirasi } from "@/components/ayarlar/anasayfa/BolumSirasi";
import { BolumEditoru } from "@/components/ayarlar/anasayfa/BolumEditoru";
import {
  initialForm,
  extractList,
  getEmlakName,
} from "@/components/ayarlar/anasayfa/bolumUtils";
import { useCallback, useEffect, useState } from "react";
import { Plus, RefreshCw, Loader2, AlertCircle, Layers } from "lucide-react";
import {
  getAnasayfaBolumler,
  createAnasayfaBolum,
  updateAnasayfaBolum,
  deleteAnasayfaBolum,
  saveAnasayfaBolumEmlaklar,
  anasayfaApiError,
} from "@/app/services/anasayfaBolum.service";
import { searchEmlaklar } from "@/app/services/emlak.service";

export default function AnasayfaYonetimi() {
  const [bolumler, setBolumler] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [editing, setEditing] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(initialForm);
  const [saving, setSaving] = useState(false);
  const [selectedIds, setSelectedIds] = useState([]);
  const [selectedNames, setSelectedNames] = useState({});
  const [query, setQuery] = useState("");

  const loadBolumler = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const data = await getAnasayfaBolumler();
      setBolumler(extractList(data));
    } catch (err) {
      setError(anasayfaApiError(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => scheduleRequest(loadBolumler), [loadBolumler]);

  const {
    results: searchResults,
    loading: searching,
    error: searchError,
    clearResults,
  } = useSearchResults(
    query,
    editing && Number(form.secimTipi) === 0,
    searchEmlaklar,
    anasayfaApiError,
  );
  function updateForm(key, value) {
    setForm((current) => ({
      ...current,
      [key]: value,
    }));
  }

  function openCreate() {
    setEditingId(null);
    setForm({
      ...initialForm,
      sira: bolumler.length,
    });

    setSelectedIds([]);
    setSelectedNames({});
    setQuery("");
    clearResults();
    setEditing(true);
    setError("");
  }

  function openEdit(bolum) {
    setEditingId(bolum.id);

    setForm({
      baslik: bolum.baslik ?? "",
      aciklama: bolum.aciklama ?? "",
      slug: bolum.slug ?? "",
      gosterimTipi: Number(bolum.gosterimTipi ?? 0),
      secimTipi: Number(bolum.secimTipi ?? 0),
      maksimumVillaSayisi: Number(bolum.maksimumVillaSayisi ?? 10),
      sira: Number(bolum.sira ?? 0),
      aktif: Boolean(bolum.aktif),
    });

    setSelectedIds((bolum.emlakIds ?? []).map(Number));

    setSelectedNames({});
    setQuery("");
    clearResults();
    setEditing(true);
    setError("");
  }

  function closeEditor() {
    if (saving) return;
    setEditing(false);
    setEditingId(null);
  }

  function addVilla(villa) {
    const id = Number(villa.id);

    if (!Number.isInteger(id) || id <= 0) return;
    if (selectedIds.includes(id)) return;

    if (selectedIds.length >= Number(form.maksimumVillaSayisi)) {
      setError(`En fazla ${form.maksimumVillaSayisi} villa seçebilirsiniz.`);
      return;
    }

    setSelectedIds((current) => [...current, id]);
    setSelectedNames((current) => ({
      ...current,
      [id]: getEmlakName(villa),
    }));

    setQuery("");
    clearResults();
    setError("");
  }

  function removeVilla(id) {
    setSelectedIds((current) => current.filter((value) => value !== id));
  }

  function moveVilla(index, direction) {
    const target = index + direction;

    if (target < 0 || target >= selectedIds.length) return;

    setSelectedIds((current) => {
      const next = [...current];
      [next[index], next[target]] = [next[target], next[index]];
      return next;
    });
  }

  async function handleSave(event) {
    event.preventDefault();

    const payload = {
      ...form,
      baslik: form.baslik.trim(),
      aciklama: form.aciklama.trim() || null,
      slug: form.slug.trim(),
      gosterimTipi: Number(form.gosterimTipi),
      secimTipi: Number(form.secimTipi),
      maksimumVillaSayisi: Number(form.maksimumVillaSayisi),
      sira: Number(form.sira),
    };

    if (!payload.baslik || !payload.slug) {
      setError("Başlık ve slug zorunludur.");
      return;
    }

    if (
      payload.secimTipi === 0 &&
      selectedIds.length > payload.maksimumVillaSayisi
    ) {
      setError("Seçilen villa sayısı maksimum sınırı aşıyor.");
      return;
    }

    setSaving(true);
    setError("");

    try {
      let id = editingId;

      if (editingId) {
        await updateAnasayfaBolum(editingId, payload);
      } else {
        const created = await createAnasayfaBolum(payload);
        id = created.id;
      }

      // Manuel moddaki villaları sırayla kaydet.
      if (payload.secimTipi === 0) {
        await saveAnasayfaBolumEmlaklar(id, selectedIds);
      }

      setEditing(false);
      setEditingId(null);
      await loadBolumler();
    } catch (err) {
      setError(anasayfaApiError(err));
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(bolum) {
    const confirmed = window.confirm(
      `"${bolum.baslik}" bölümünü silmek istiyor musunuz?`,
    );

    if (!confirmed) return;

    setError("");

    try {
      await deleteAnasayfaBolum(bolum.id);
      await loadBolumler();
    } catch (err) {
      setError(anasayfaApiError(err));
    }
  }

  async function changeOrder(bolum, direction) {
    const ordered = [...bolumler].sort(
      (a, b) => a.sira - b.sira || a.id - b.id,
    );

    const index = ordered.findIndex((x) => x.id === bolum.id);
    const target = index + direction;

    if (target < 0 || target >= ordered.length) return;

    const next = [...ordered];
    [next[index], next[target]] = [next[target], next[index]];

    try {
      setSaving(true);
      setError("");

      // Mevcut backend'de toplu sıralama endpoint'i yok.
      // Sıralamayı mevcut PUT endpoint'iyle kaydediyoruz.
      for (let i = 0; i < next.length; i++) {
        const item = next[i];

        if (item.sira === i) continue;

        await updateAnasayfaBolum(item.id, {
          baslik: item.baslik,
          aciklama: item.aciklama,
          slug: item.slug,
          gosterimTipi: item.gosterimTipi,
          secimTipi: item.secimTipi,
          maksimumVillaSayisi: item.maksimumVillaSayisi,
          sira: i,
          aktif: item.aktif,
        });
      }

      await loadBolumler();
    } catch (err) {
      setError(anasayfaApiError(err));
      await loadBolumler();
    } finally {
      setSaving(false);
    }
  }

  const ordered = [...bolumler].sort((a, b) => a.sira - b.sira || a.id - b.id);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
        <div className="flex items-start gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
            <Layers size={21} />
          </div>

          <div>
            <h2 className="text-lg font-bold text-slate-900">
              Anasayfa Yönetimi
            </h2>

            <p className="mt-1 max-w-lg text-sm text-slate-500">
              Anasayfada gösterilen villa sliderlarını, bölüm sıralamalarını ve
              seçilen villaları yönetin.
            </p>
          </div>
        </div>

        <div className="flex gap-2">
          <button
            type="button"
            onClick={loadBolumler}
            disabled={loading || saving}
            className="flex h-10 items-center gap-2 rounded-xl border border-slate-200 px-3 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
          >
            <RefreshCw size={16} className={loading ? "animate-spin" : ""} />
            Yenile
          </button>

          <button
            type="button"
            onClick={openCreate}
            disabled={saving}
            className="flex h-10 items-center gap-2 rounded-xl bg-blue-600 px-4 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
          >
            <Plus size={17} />
            Yeni Bölüm
          </button>
        </div>
      </div>

      {error && (
        <div
          role="alert"
          className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
        >
          <AlertCircle size={18} className="mt-0.5 shrink-0" />
          {error}
        </div>
      )}

      {loading ? (
        <div className="flex min-h-64 items-center justify-center gap-3 rounded-2xl border border-slate-200 bg-white text-sm text-slate-500">
          <Loader2 size={21} className="animate-spin text-blue-600" />
          Bölümler yükleniyor...
        </div>
      ) : ordered.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center">
          <Layers size={35} className="mx-auto text-slate-300" />

          <h3 className="mt-4 font-semibold text-slate-800">
            Henüz anasayfa bölümü yok
          </h3>

          <p className="mt-2 text-sm text-slate-500">
            İlk slider bölümünü oluşturabilirsiniz.
          </p>

          <button
            type="button"
            onClick={openCreate}
            className="mt-5 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white"
          >
            İlk Bölümü Oluştur
          </button>
        </div>
      ) : (
        <BolumSirasi
          ordered={ordered}
          saving={saving}
          changeOrder={changeOrder}
          openEdit={openEdit}
          handleDelete={handleDelete}
        />
      )}

      {/* BÖLÜM OLUŞTUR / DÜZENLE */}
      {editing && (
        <BolumEditoru
          editingId={editingId}
          closeEditor={closeEditor}
          saving={saving}
          handleSave={handleSave}
          form={form}
          updateForm={updateForm}
          selectedIds={selectedIds}
          query={query}
          setQuery={setQuery}
          searching={searching}
          searchError={searchError}
          searchResults={searchResults}
          addVilla={addVilla}
          selectedNames={selectedNames}
          moveVilla={moveVilla}
          removeVilla={removeVilla}
        />
      )}
    </div>
  );
}
