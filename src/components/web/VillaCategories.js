"use client";
import { useState, useEffect } from "react";
import { useWatch, useController } from "react-hook-form";
import { Layers3 } from "lucide-react";
import api from "@/app/lib/apiClient";
import { emlakToFormValues } from "@/utils/emlakFormMapper";
import { input, note } from "@/components/tanim/common";
import { card, Tag, Notice } from "./ui";

function Categories({ id, values: v, field }) {
  const [state, save] = useState({});
  const body = JSON.stringify({
    id: Number(id) || 0,
    varsayilan: !id && v.tercihler == null,
    bolgeId: +v.bolgeId || 0,
    tip: +v.emlakTipi || 0,
    kapasite: +v.kapasite || 0,
    oda: +v.yatakOdasiSayisi || 0,
    lat: v.latitude == null || v.latitude === "" ? null : +v.latitude,
    lng: v.longitude == null || v.longitude === "" ? null : +v.longitude,
    ozellikler: (v.ozellikIds || []).map(Number),
    havuzlar: (v.havuzBilgileri || []).map((h) => ({
      tip: h.havuzTipi || "",
      korunak: +h.mahremiyet || 0,
    })),
    kurallar: (v.tercihler || []).map((x) => ({
      id: +x.tanimId,
      durum: x.durum || "",
    })),
  });
  useEffect(() => {
    let dead = false;
    const t = setTimeout(
      () =>
        api
          .post("/web/villa-kategorileri", JSON.parse(body))
          .then((r) => {
            if (!dead)
              save(Array.isArray(r.data) ? { data: r.data } : { err: true });
          })
          .catch(() => {
            if (!dead) save({ err: true });
          }),
      350,
    );
    return () => {
      dead = true;
      clearTimeout(t);
    };
  }, [body]);
  const overrides = field?.value || [];
  return (
    <section id="villa-kategoriler" className={card + " scroll-mt-40"}>
      <h3 className="flex items-center gap-2 font-semibold text-slate-900">
        <Layers3 className="text-blue-600" size={19} />
        Villa kategorileri
      </h3>
      {state.err ? (
        <Notice bad>Kategoriler yüklenemedi. Mevcut seçimler korunur.</Notice>
      ) : !state.data ? (
        <span className={note}>Eşleşmeler hesaplanıyor…</span>
      ) : (
        <>
          <div className="flex flex-wrap gap-2">
            {state.data.map((x) => {
              const karar =
                overrides.find((a) => a.id === x.id)?.durum ?? x.durum;
              const dahil =
                x.mod === "oto" || karar === "oto"
                  ? x.otomatik
                  : karar === "dahil";
              if (!field && !dahil) return null;
              return (
                <div
                  key={x.id}
                  className="flex max-w-full flex-wrap items-center gap-2 rounded-xl border border-slate-200 px-3 py-2 text-sm"
                >
                  <b>
                    {x.ad}
                    {!x.aktif && " · Taslak"}
                  </b>
                  <Tag ok={dahil}>
                    {dahil ? (x.otomatik ? "Eşleşti" : "Dahil") : "Dışarıda"}
                  </Tag>
                  {field && x.mod !== "oto" && (
                    <select
                      aria-label={x.ad + " kategori kararı"}
                      className={input + " max-w-36"}
                      value={karar}
                      onChange={(e) => {
                        let rows = overrides.filter((a) => a.id !== x.id);
                        if (e.target.value !== x.durum)
                          rows.push({
                            id: x.id,
                            durum: e.target.value,
                            surum: x.surum,
                          });
                        field.onChange(rows);
                      }}
                    >
                      <option value="oto">Varsayılan</option>
                      <option value="dahil">Dahil et</option>
                      <option value="haric">Hariç tut</option>
                    </select>
                  )}
                </div>
              );
            })}
          </div>
          <p className={note}>
            {state.data.length === 0
              ? "Henüz kategori oluşturulmadı."
              : field
                ? "Otomatik eşleşmeler villa bilgileriyle güncellenir. Manuel ve karma kategorilerde seçiminizi değiştirebilirsiniz."
                : !state.data.some((x) => x.dahil)
                  ? "Bu villa bir kategoriye bağlı değil."
                  : null}
          </p>
        </>
      )}
    </section>
  );
}
export function VillaCategories({ id }) {
  const values = useWatch(),
    { field } = useController({ name: "kategoriKararlari" });
  return <Categories id={id} field={field} values={values} />;
}
export function VillaCategoryDetail({ villa }) {
  return <Categories id={villa.id} values={emlakToFormValues(villa)} />;
}
