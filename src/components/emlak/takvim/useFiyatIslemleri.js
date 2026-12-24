import { useState } from "react";
import {
  createTakvimFiyat,
  updateTakvimFiyat,
  deleteTakvimFiyat,
  takvimApiError,
} from "@/app/services/emlakTakvim.service";

export function useFiyatIslemleri({
  id,
  loadError,
  setSaving,
  setDeleting,
  setNotice,
  refresh,
  busy,
}) {
  // FİYAT MODALLARI
  const [priceFormOpen, setPriceFormOpen] = useState(false);
  const [editingPrice, setEditingPrice] = useState(null);
  const [priceToDelete, setPriceToDelete] = useState(null);
  const [priceFormError, setPriceFormError] = useState("");
  const [priceDeleteError, setPriceDeleteError] = useState("");

  const openCreatePrice = () => {
    setEditingPrice(null);
    setPriceFormError("");
    setPriceFormOpen(true);
  };

  const openEditPrice = (item) => {
    setEditingPrice(item);
    setPriceFormError("");
    setPriceFormOpen(true);
  };

  // FİYAT EKLE / GÜNCELLE
  const handleSavePrice = async (payload) => {
    if (busy || loadError) return;

    setSaving(true);
    setPriceFormError("");

    try {
      const isEditing = Boolean(editingPrice);

      if (isEditing) {
        await updateTakvimFiyat(editingPrice.id, {
          ...payload,
          emlakId: Number(id),
        });
      } else {
        await createTakvimFiyat(id, payload);
      }

      setPriceFormOpen(false);
      setEditingPrice(null);

      setNotice(
        isEditing
          ? "Fiyat dönemi başarıyla güncellendi."
          : "Yeni fiyat dönemi oluşturuldu.",
      );

      refresh();
    } catch (error) {
      setPriceFormError(takvimApiError(error));
    } finally {
      setSaving(false);
    }
  };

  // FİYAT SİL
  const handleDeletePrice = async () => {
    if (!priceToDelete || busy || loadError) return;

    setDeleting(true);
    setPriceDeleteError("");

    try {
      await deleteTakvimFiyat(priceToDelete.id);

      setPriceToDelete(null);
      setNotice("Fiyat dönemi silindi.");

      refresh();
    } catch (error) {
      setPriceDeleteError(takvimApiError(error));
    } finally {
      setDeleting(false);
    }
  };

  // REZERVASYON BLOKELERİ İÇİN SİLME AÇILMASIN

  return {
    priceFormOpen,
    setPriceFormOpen,
    editingPrice,
    setEditingPrice,
    priceToDelete,
    setPriceToDelete,
    priceFormError,
    setPriceFormError,
    priceDeleteError,
    setPriceDeleteError,
    openCreatePrice,
    openEditPrice,
    handleSavePrice,
    handleDeletePrice,
  };
}
