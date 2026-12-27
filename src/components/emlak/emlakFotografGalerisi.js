"use client";

import { YerelYukleme } from "@/components/emlak/galeri/YerelYukleme";
import { FotografListesi } from "@/components/emlak/galeri/FotografListesi";
import {
  MAX_FILES,
  MAX_SIZE,
  ACCEPTED_TYPES,
  moveItem,
} from "@/components/emlak/galeri/fotografUtils";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  UploadCloud,
  FolderOpen,
  Trash2,
  X,
  Loader2,
  AlertCircle,
  CheckCircle2,
} from "lucide-react";
import {
  getEmlakFotograflar,
  uploadEmlakFotograflar,
  deleteEmlakFotograf,
  setEmlakKapakFotograf,
  reorderEmlakFotograflar,
} from "@/app/services/emlakFotograf.service";
import DrivePhotos from "./drive/DrivePhotos";

export default function EmlakFotografGalerisi({
  emlakId,
  driveEnabled = false,
}) {
  const [source, setSource] = useState("local");
  const [driveBusy, setDriveBusy] = useState(false);
  const loadVersion = useRef(null);
  const fileInputRef = useRef(null);
  const dragItemRef = useRef(null);
  const [photos, setPhotos] = useState([]);
  const [savedIds, setSavedIds] = useState([]);
  const [pendingFiles, setPendingFiles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [savingOrder, setSavingOrder] = useState(false);
  const [actionId, setActionId] = useState(null);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [dragOverId, setDragOverId] = useState(null);

  const galleryBusy = loading || uploading || savingOrder || actionId !== null;
  const busy = galleryBusy || driveBusy;

  const changedOrder = useMemo(() => {
    const current = photos.map((p) => p.id);

    return (
      current.length === savedIds.length &&
      current.some((id, index) => id !== savedIds[index])
    );
  }, [photos, savedIds]);

  const coverPhoto = useMemo(
    () => photos.find((photo) => photo.kapakMi),
    [photos],
  );

  const loadPhotos = useCallback(async () => {
    const version = Symbol();
    loadVersion.current = version;
    setLoading(true);
    setError("");

    try {
      const result = await getEmlakFotograflar(emlakId);

      if (loadVersion.current !== version) return;
      const ordered = Array.isArray(result)
        ? [...result].sort((a, b) => a.sira - b.sira || a.id - b.id)
        : [];

      setPhotos(ordered);
      setSavedIds(ordered.map((photo) => photo.id));
    } catch (err) {
      if (loadVersion.current !== version) return;
      console.error(err);
      setError("Fotoğraflar yüklenirken hata oluştu.");
    } finally {
      if (loadVersion.current === version) setLoading(false);
    }
  }, [emlakId]);

  useEffect(() => {
    let active = true;
    queueMicrotask(() => {
      if (active) loadPhotos();
    });
    return () => {
      active = false;
      loadVersion.current = null;
    };
  }, [loadPhotos]);

  // Refresh expired signed URLs without resetting unsaved drag-and-drop changes.
  const lastRenewal = useRef(0);
  const renewLinks = async () => {
    if (Date.now() - lastRenewal.current < 30000) return;
    lastRenewal.current = Date.now();
    const version = loadVersion.current;
    try {
      const fresh = await getEmlakFotograflar(emlakId);
      if (version !== loadVersion.current) return;
      const byId = new Map(fresh.map((item) => [item.id, item]));
      setPhotos((items) =>
        items.map((item) => {
          const next = byId.get(item.id);
          return next
            ? { ...item, ortaUrl: next.ortaUrl, dosyaYolu: next.dosyaYolu }
            : item;
        }),
      );
    } catch {
      setError("Fotoğraf bağlantıları yenilenemedi. Galeriyi yenileyin.");
    }
  };

  const previewUrlsRef = useRef(new Set());

  useEffect(() => {
    const urls = previewUrlsRef.current;

    return () => {
      for (const url of urls) {
        URL.revokeObjectURL(url);
      }
      urls.clear();
    };
  }, []);

  const addFiles = (fileList) => {
    const incoming = Array.from(fileList || []);

    if (incoming.length === 0) return;

    setError("");
    setSuccess("");

    if (incoming.length + pendingFiles.length > MAX_FILES) {
      setError(`Tek seferde en fazla ${MAX_FILES} fotoğraf seçebilirsin.`);
      return;
    }

    const invalid = incoming.find(
      (file) =>
        !ACCEPTED_TYPES.includes(file.type) ||
        file.size === 0 ||
        file.size > MAX_SIZE,
    );

    if (invalid) {
      setError(
        "Yalnızca JPEG, PNG ve WebP dosyaları yüklenebilir. Fotoğraf başına maksimum 10 MB.",
      );
      return;
    }

    const newItems = incoming.map((file) => {
      const previewUrl = URL.createObjectURL(file);
      previewUrlsRef.current.add(previewUrl);

      return {
        id: crypto.randomUUID(),
        file,
        previewUrl,
      };
    });

    setPendingFiles((prev) => [...prev, ...newItems]);
  };

  const removePending = (id) => {
    const selected = pendingFiles.find((item) => item.id === id);

    if (selected) {
      URL.revokeObjectURL(selected.previewUrl);
      previewUrlsRef.current.delete(selected.previewUrl);
    }

    setPendingFiles((prev) => prev.filter((item) => item.id !== id));
  };

  const clearPending = () => {
    for (const item of pendingFiles) {
      URL.revokeObjectURL(item.previewUrl);
      previewUrlsRef.current.delete(item.previewUrl);
    }

    setPendingFiles([]);

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleUpload = async () => {
    if (pendingFiles.length === 0 || busy || changedOrder) return;

    setUploading(true);
    setProgress(0);
    setError("");
    setSuccess("");

    const total = pendingFiles.reduce((sum, item) => sum + item.file.size, 0);
    let completed = 0;
    let sent = 0;
    try {
      // Keep multipart bodies small and preserve gallery order across requests.
      while (completed < pendingFiles.length) {
        const batch = [];
        let bytes = 0;
        for (const item of pendingFiles.slice(completed)) {
          if (batch.length === 4 || bytes + item.file.size > 15 * 1024 * 1024)
            break;
          batch.push(item);
          bytes += item.file.size;
        }
        await uploadEmlakFotograflar(
          emlakId,
          batch.map((item) => item.file),
          (event) => {
            if (event.total) {
              setProgress(
                Math.round(
                  ((sent + (bytes * event.loaded) / event.total) * 100) / total,
                ),
              );
            }
          },
        );
        completed += batch.length;
        sent += bytes;
        for (const item of batch) {
          URL.revokeObjectURL(item.previewUrl);
          previewUrlsRef.current.delete(item.previewUrl);
        }
        setPendingFiles(pendingFiles.slice(completed));
      }
      setSuccess("Fotoğraflar başarıyla yüklendi.");
      await loadPhotos();
    } catch (err) {
      await loadPhotos();
      const detail =
        err.response?.data?.message ||
        "Yükleme doğrulanamadı. Tekrar denemeden önce galeriyi kontrol et.";
      setError(
        completed ? completed + " fotoğraf kaydedildi. " + detail : detail,
      );
    } finally {
      setUploading(false);
      setProgress(0);
    }
  };

  const handleCover = async (photo) => {
    if (busy || photo.kapakMi || changedOrder) return;

    setActionId(photo.id);
    setError("");
    setSuccess("");

    try {
      await setEmlakKapakFotograf(emlakId, photo.id);

      setPhotos((prev) =>
        prev.map((item) => ({
          ...item,
          kapakMi: item.id === photo.id,
        })),
      );

      setSuccess("Kapak fotoğrafı güncellendi.");
    } catch (err) {
      setError(
        err.response?.data?.message || "Kapak fotoğrafı değiştirilemedi.",
      );
    } finally {
      setActionId(null);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget || busy || changedOrder) return;

    const targetId = deleteTarget.id;

    setActionId(targetId);
    setError("");
    setSuccess("");

    try {
      await deleteEmlakFotograf(emlakId, targetId);

      setDeleteTarget(null);

      setSuccess("Fotoğraf silindi.");

      await loadPhotos();
    } catch (err) {
      setError(err.response?.data?.message || "Fotoğraf silinemedi.");
    } finally {
      setActionId(null);
    }
  };

  const reorderLocal = (from, to) => {
    if (busy) return;

    setPhotos((prev) => moveItem(prev, from, to));
    setSuccess("");
  };

  const onDragStart = (event, index) => {
    if (busy) {
      event.preventDefault();
      return;
    }

    dragItemRef.current = index;

    event.dataTransfer.effectAllowed = "move";
    event.dataTransfer.setData("text/plain", String(index));
  };

  const onDrop = (event, targetIndex) => {
    event.preventDefault();

    const sourceIndex = dragItemRef.current;

    if (sourceIndex !== null && !busy) {
      reorderLocal(sourceIndex, targetIndex);
    }

    dragItemRef.current = null;
    setDragOverId(null);
  };

  const saveOrder = async () => {
    if (!changedOrder || busy) return;

    setSavingOrder(true);
    setError("");
    setSuccess("");

    try {
      const ids = photos.map((photo) => photo.id);

      await reorderEmlakFotograflar(emlakId, ids);

      setSavedIds(ids);
      setSuccess("Fotoğraf sıralaması kaydedildi.");
    } catch (err) {
      setError(err.response?.data?.message || "Sıralama kaydedilemedi.");
    } finally {
      setSavingOrder(false);
    }
  };

  const cancelOrder = () => {
    const positions = new Map(savedIds.map((id, index) => [id, index]));

    setPhotos((prev) =>
      [...prev].sort(
        (a, b) => (positions.get(a.id) ?? 0) - (positions.get(b.id) ?? 0),
      ),
    );
  };

  return (
    <div className="space-y-6">
      {/* Mesajlar */}
      {error && (
        <div
          role="alert"
          className="flex items-center gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
        >
          <AlertCircle size={18} className="shrink-0" />
          <span className="flex-1">{error}</span>
          <button
            type="button"
            onClick={() => setError("")}
            aria-label="Hatayı kapat"
          >
            <X size={16} />
          </button>
        </div>
      )}

      {success && (
        <div
          role="status"
          className="flex items-center gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-700"
        >
          <CheckCircle2 size={18} />
          {success}
        </div>
      )}

      {/* Upload Section */}
      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        {driveEnabled && (
          <div
            role="group"
            aria-label="Yükleme kaynağı"
            className="grid grid-cols-2 gap-1 border-b border-slate-100 bg-slate-50/70 p-2 sm:flex sm:gap-2 sm:px-5 sm:py-3"
          >
            {[
              ["local", UploadCloud, "Bilgisayardan yükle"],
              ["drive", FolderOpen, "Google Drive’dan ekle"],
            ].map(([key, Icon, title]) => (
              <button
                key={key}
                type="button"
                aria-pressed={source === key}
                disabled={driveBusy || uploading}
                onClick={() => {
                  setSource(key);
                  setSuccess("");
                }}
                className={
                  "inline-flex items-center justify-center gap-2 rounded-xl border px-2 py-3 text-xs font-semibold transition sm:px-4 sm:text-sm " +
                  (source === key
                    ? "border-blue-200 bg-white text-blue-700 shadow-sm"
                    : "border-transparent text-slate-600 hover:bg-white")
                }
              >
                <Icon size={18} className="shrink-0" />
                {title}
                {key === "local" && pendingFiles.length > 0 && (
                  <span className="rounded-md bg-blue-100 px-1.5 text-xs text-blue-800">
                    {pendingFiles.length}
                  </span>
                )}
              </button>
            ))}
          </div>
        )}
        {changedOrder && (
          <p className="bg-amber-50 px-5 py-3 text-sm text-amber-900">
            Yeni fotoğraf eklemeden önce{" "}
            <a href="#villa-galeri" className="font-semibold underline">
              galeri sıralamasını kaydet
            </a>{" "}
            veya sıralamadan vazgeç.
          </p>
        )}
        {driveEnabled && (
          <div hidden={source !== "drive"}>
            <DrivePhotos
              key={emlakId}
              emlakId={emlakId}
              disabled={galleryBusy || Boolean(deleteTarget)}
              changedOrder={changedOrder}
              busy={driveBusy}
              setBusy={setDriveBusy}
              setSource={setSource}
              refresh={loadPhotos}
            />
          </div>
        )}
        <YerelYukleme
          source={source}
          fileInputRef={fileInputRef}
          busy={busy}
          addFiles={addFiles}
          pendingFiles={pendingFiles}
          clearPending={clearPending}
          uploading={uploading}
          removePending={removePending}
          progress={progress}
          changedOrder={changedOrder}
          handleUpload={handleUpload}
        />
      </section>

      {/* Gallery */}
      <FotografListesi
        renewLinks={renewLinks}
        photos={photos}
        loadPhotos={loadPhotos}
        busy={busy}
        changedOrder={changedOrder}
        loading={loading}
        cancelOrder={cancelOrder}
        saveOrder={saveOrder}
        savingOrder={savingOrder}
        coverPhoto={coverPhoto}
        onDragStart={onDragStart}
        setDragOverId={setDragOverId}
        onDrop={onDrop}
        dragItemRef={dragItemRef}
        dragOverId={dragOverId}
        handleCover={handleCover}
        reorderLocal={reorderLocal}
        setDeleteTarget={setDeleteTarget}
      />

      {/* Delete confirmation */}
      {deleteTarget && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/50 p-4">
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Fotoğrafı sil"
            className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl"
          >
            <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-red-50 text-red-600">
              <Trash2 size={23} />
            </div>

            <h3 className="text-lg font-bold text-slate-900">
              Fotoğraf silinsin mi?
            </h3>

            <p className="mt-2 text-sm leading-6 text-slate-500">
              Bu fotoğraf kalıcı olarak silinecek. İşlem geri alınamaz.
            </p>

            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                disabled={actionId !== null}
                className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-50 disabled:opacity-50"
              >
                Vazgeç
              </button>

              <button
                type="button"
                onClick={handleDelete}
                disabled={busy}
                className="inline-flex items-center gap-2 rounded-xl bg-red-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-50"
              >
                {actionId !== null && (
                  <Loader2 size={16} className="animate-spin" />
                )}
                Fotoğrafı Sil
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
