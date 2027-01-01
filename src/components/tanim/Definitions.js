"use client";
import { useEffect, useRef, useState } from "react";
import {
  Layers,
  MapPinned,
  MapPin,
  ClipboardList,
  ConciergeBell,
  SlidersHorizontal,
  Plus,
  Trash2,
  PencilLine,
  X,
  Map as MapIcon,
  Search,
} from "lucide-react";
import api from "@/app/lib/apiClient";
import PageBanner from "@/components/common/PageBanner";
import Pagination from "@/components/common/Pagination";
import { getBolgeler } from "@/app/services/bolge.service";
import { extractList } from "@/utils/apiResponse";
import {
  Icon,
  icons,
  states,
  Badge,
  button,
  primary,
  input,
  note,
  label,
  Retry,
  useDefinitions,
} from "./common";
import MapPicker from "./MapPicker";
import Features from "./Features";

const sections = {
  ozellik: ["Emlak Özellikleri", SlidersHorizontal],
  grup: [
    "Özellik Grupları",
    Layers,
    "Özellik Grubu",
    "Villa formunda özelliklerin hangi başlık altında görüneceğini belirleyin.",
  ],
  mesafe: [
    "Mesafe Türleri",
    MapPinned,
    "Mesafe Türü",
    "Her tür için villaya en yakın kaç yerin gösterileceğini seçin.",
  ],
  yer: [
    "Çevredeki Yerler",
    MapPin,
    "Yer",
    "Konumu bir kez kaydedin. Her villa için en yakın aktif yerler kuş uçuşu mesafeye göre sıralanır.",
  ],
  kural: [
    "Ev Kuralları",
    ClipboardList,
    "Ev Kuralı",
    "Yeni villalarda seçili gelecek kuralları ve durumlarını belirleyin.",
  ],
  hizmet: [
    "Hizmetler",
    ConciergeBell,
    "Hizmet",
    "Yeni villalardaki hizmet tercihlerini yönetin. Bu bilgiler ücret hesaplarını değiştirmez.",
  ],
};
const endpoint = (k) =>
  "/emlak-tanim/" + (k === "grup" || k === "yer" ? k : "tanim");
function defaults(k) {
  if (k === "grup") return { id: null, ad: "" };
  if (k === "yer")
    return {
      id: 0,
      ad: "",
      latitude: "",
      longitude: "",
      aktif: true,
      bolgeId: "",
      tanimId: "",
    };
  return {
    id: 0,
    tur: k,
    ad: "",
    ikon: k === "kural" ? "ShieldCheck" : k === "hizmet" ? "Check" : "MapPin",
    adet: 1,
    aktif: true,
    sira: 100,
    goster: false,
    durum: k === "kural" ? "yasak" : k === "hizmet" ? "dahil" : "",
    aciklama: "",
  };
}
function Editor({ kind, record, close, save, types, regions }) {
  const [item, set] = useState(record || defaults(kind)),
    [busy, setBusy] = useState(false),
    [error, setError] = useState(""),
    [map, setMap] = useState(false);
  const ref = useRef(null);
  useEffect(() => {
    const d = ref.current;
    d.showModal();
    return () => d.close();
  }, []);
  function patch(changes) {
    set((old) => ({ ...old, ...changes }));
  }
  function attr(k) {
    return { value: item[k], onChange: (e) => patch({ [k]: e.target.value }) };
  }
  function tick(k, text) {
    return (
      <label className="flex items-center gap-2 text-sm font-medium text-slate-700">
        <input
          className="size-4 accent-blue-600"
          type="checkbox"
          checked={item[k]}
          onChange={(e) => patch({ [k]: e.target.checked })}
        />
        {text}
      </label>
    );
  }
  async function submit(e) {
    e.preventDefault();
    if (busy) return;
    setBusy(true);
    setError("");
    try {
      const body = { ...item };
      for (const k of [
        "latitude",
        "longitude",
        "bolgeId",
        "tanimId",
        "adet",
        "sira",
      ])
        if (k in body) body[k] = Number(body[k]);
      await api.post(endpoint(kind), body);
      save();
    } catch (ex) {
      setError(
        ex.response?.data?.message || "Kaydedilemedi. Alanları kontrol edin.",
      );
      setBusy(false);
    }
  }
  return (
    <dialog
      ref={ref}
      aria-labelledby="tanim-baslik"
      onCancel={(e) => {
        e.preventDefault();
        if (!busy) close();
      }}
      className="m-auto max-h-[90dvh] w-[min(94vw,650px)] rounded-2xl bg-white p-0 text-slate-800 shadow-xl backdrop:bg-slate-950/40"
    >
      <form onSubmit={submit}>
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
          <h2 id="tanim-baslik" className="text-lg font-bold">
            {record
              ? sections[kind][2] + " Düzenle"
              : "Yeni " + sections[kind][2]}
          </h2>
          <button
            type="button"
            aria-label="Kapat"
            disabled={busy}
            onClick={close}
          >
            <X size={20} />
          </button>
        </div>
        <fieldset disabled={busy} className="min-w-0 space-y-5 p-5">
          <label className={label}>
            Ad
            <input
              {...attr("ad")}
              className={input}
              required
              minLength={2}
              maxLength={kind === "grup" ? 80 : kind === "yer" ? 120 : 100}
            />
          </label>
          {kind === "yer" ? (
            <>
              <div className="grid gap-4 sm:grid-cols-2">
                <label className={label}>
                  Mesafe türü
                  <select className={input} required {...attr("tanimId")}>
                    <option value="">Seçin</option>
                    {types.map((t) => (
                      <option key={t.id} value={t.id}>
                        {t.ad}
                        {t.aktif ? "" : " (pasif)"}
                      </option>
                    ))}
                  </select>
                </label>
                <label className={label}>
                  Bölge
                  <select className={input} required {...attr("bolgeId")}>
                    <option value="">Seçin</option>
                    {regions.map((r) => (
                      <option key={r.id} value={r.id}>
                        {r.ad}
                      </option>
                    ))}
                  </select>
                </label>
                {[
                  ["latitude", "Enlem", 90],
                  ["longitude", "Boylam", 180],
                ].map(([key, title, max]) => (
                  <label key={key} className={label}>
                    {title}
                    <input
                      required
                      className={input}
                      type="number"
                      step="any"
                      min={-max}
                      max={max}
                      {...attr(key)}
                    />
                  </label>
                ))}
              </div>
              <button
                type="button"
                className={button}
                onClick={() => setMap(!map)}
              >
                <MapIcon size={16} />
                {map ? "Haritayı kapat" : "Haritadan seç"}
              </button>
              {map && (
                <MapPicker
                  lat={item.latitude}
                  lng={item.longitude}
                  pick={patch}
                />
              )}
            </>
          ) : (
            kind !== "grup" && (
              <>
                <div>
                  <p className={label + " mb-2"}>İkon</p>
                  <div className="flex flex-wrap gap-1.5">
                    {Object.keys(icons).map((k) => (
                      <button
                        key={k}
                        type="button"
                        onClick={() => patch({ ikon: k })}
                        aria-label={k}
                        aria-pressed={item.ikon === k}
                        title={k}
                        className={
                          "grid size-10 place-items-center rounded-xl border " +
                          (k === item.ikon
                            ? "border-blue-600 bg-blue-50 text-blue-700"
                            : "border-slate-200 text-slate-500 hover:bg-slate-50")
                        }
                      >
                        <Icon name={k} />
                      </button>
                    ))}
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <label className={label}>
                    Sıra
                    <input
                      required
                      type="number"
                      className={input}
                      min={0}
                      max={99999}
                      {...attr("sira")}
                    />
                  </label>
                  {kind === "mesafe" ? (
                    <label className={label}>
                      Yer sayısı
                      <input
                        type="number"
                        className={input}
                        min={1}
                        max={10}
                        required
                        {...attr("adet")}
                      />
                    </label>
                  ) : (
                    <label className={label}>
                      Varsayılan durum
                      <select className={input} {...attr("durum")}>
                        {Object.entries(states[kind]).map(([id, title]) => (
                          <option key={id} value={id}>
                            {title}
                          </option>
                        ))}
                      </select>
                    </label>
                  )}
                </div>
                {states[kind] && (
                  <>
                    <label className={label}>
                      Varsayılan açıklama
                      <textarea
                        {...attr("aciklama")}
                        className={input}
                        rows={2}
                        maxLength={400}
                      />
                    </label>
                    {tick("goster", "Yeni villalarda seçili gelsin")}
                    <p className={note}>
                      Durum ve açıklama mevcut villalarda korunur. Ad, ikon ve
                      aktiflik tüm villalarda ortaktır.
                    </p>
                  </>
                )}
              </>
            )
          )}
          {kind !== "grup" && tick("aktif", "Aktif")}
        </fieldset>
        {error && (
          <p role="alert" className="px-5 text-sm text-rose-700">
            {error}
          </p>
        )}
        <div className="flex justify-end gap-2 border-t border-slate-100 p-4">
          <button
            type="button"
            disabled={busy}
            onClick={close}
            className={button}
          >
            Vazgeç
          </button>
          <button type="submit" disabled={busy} className={primary}>
            {busy ? "Kaydediliyor…" : "Kaydet"}
          </button>
        </div>
      </form>
    </dialog>
  );
}
function Panel({ kind, data, refresh }) {
  const [regions, setRegions] = useState([]),
    [error, setError] = useState(""),
    [query, search] = useState(""),
    [edit, open] = useState(false),
    [page, go] = useState(1);
  useEffect(() => {
    if (kind !== "yer") return;
    let alive = true;
    getBolgeler()
      .then((d) => {
        if (alive) setRegions(extractList(d));
      })
      .catch(() => {
        if (alive) setError("Bölgeler yüklenemedi. Sekmeyi tekrar açın.");
      });
    return () => {
      alive = false;
    };
  }, [kind]);
  const types = data.tanimlar.filter((x) => x.tur === "mesafe");
  const entries =
    kind === "yer"
      ? data.yerler
      : kind === "grup"
        ? data.gruplar
        : data.tanimlar.filter((x) => x.tur === kind);
  const type = (r) => types.find((t) => t.id === r.tanimId);
  const region = (r) => regions.find((t) => t.id === r.bolgeId)?.ad;
  const filtered = entries.filter((x) =>
    [x.ad, region(x), type(x)?.ad]
      .join(" ")
      .toLocaleLowerCase("tr-TR")
      .includes(query.trim().toLocaleLowerCase("tr-TR")),
  );
  const current = Math.min(page, Math.max(1, Math.ceil(filtered.length / 15)));
  async function remove(row) {
    if (!window.confirm(row.ad + " kaydı silinsin mi?")) return;
    try {
      await api.delete(endpoint(kind) + "/" + row.id);
      refresh();
    } catch (ex) {
      setError(ex.response?.data?.message || "Kayıt silinemedi.");
    }
  }
  return (
    <section className="min-w-0 rounded-2xl border border-slate-200 bg-white shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 p-5">
        <div className="min-w-0 flex-1 basis-60">
          <h2 className="text-base font-bold text-slate-900">
            {sections[kind][0]} · {entries.length}
          </h2>
          <p className={note}>{sections[kind][3]}</p>
        </div>
        <button className={primary} onClick={() => open(null)}>
          <Plus size={16} />
          Yeni {sections[kind][2]}
        </button>
      </div>
      <div className="relative m-4 max-w-md">
        <Search size={16} className="absolute top-3 left-3 text-slate-400" />
        <input
          className={input + " pl-9"}
          type="search"
          placeholder={
            kind === "yer" ? "Yer, tür veya bölge ara" : "Ada göre ara"
          }
          aria-label="Kayıt ara"
          value={query}
          onChange={(e) => {
            search(e.target.value);
            go(1);
          }}
        />
      </div>
      {error && (
        <p
          role="alert"
          className="m-4 rounded-xl bg-rose-50 p-3 text-sm text-rose-700"
        >
          {error}
        </p>
      )}
      <ul className="divide-y divide-slate-100 border-t border-slate-100">
        {filtered.slice((current - 1) * 15, current * 15).map((r) => (
          <li
            key={r.id}
            className="flex flex-wrap items-center gap-3 px-5 py-4 hover:bg-slate-50/70"
          >
            <div className="grid size-10 shrink-0 place-items-center rounded-xl bg-blue-50 text-blue-600">
              {kind === "grup" ? (
                <Layers size={19} />
              ) : (
                <Icon name={r.ikon || type(r)?.ikon} />
              )}
            </div>
            <div className="min-w-0 flex-1 basis-40">
              <p className="break-words text-sm font-semibold text-slate-900">
                {r.ad}
              </p>
              <p className={note}>
                {kind === "yer"
                  ? [
                      type(r)?.ad,
                      region(r),
                      r.latitude + ", " + r.longitude,
                    ].join(" · ")
                  : kind === "grup"
                    ? r.id <= 3
                      ? "Temel grup"
                      : "Özel grup"
                    : kind === "mesafe"
                      ? "En yakın " + r.adet + " yer · Sıra " + r.sira
                      : (r.goster ? "Yeni villalarda seçili" : "İsteğe bağlı") +
                        " · Sıra " +
                        r.sira}
              </p>
            </div>
            {states[kind] && <Badge tur={kind} value={r.durum} />}
            {kind !== "grup" && (
              <span className="w-16 text-center text-xs font-medium text-slate-600">
                {r.aktif ? "Aktif" : "Pasif"}
              </span>
            )}
            <div className="ml-auto flex gap-2">
              <button
                aria-label={r.ad + " düzenle"}
                onClick={() => open(r)}
                className={button}
              >
                <PencilLine size={16} />
              </button>
              {!(kind === "grup" && r.id <= 3) && (
                <button
                  aria-label={r.ad + " sil"}
                  onClick={() => remove(r)}
                  className={button}
                >
                  <Trash2 size={16} className="text-rose-600" />
                </button>
              )}
            </div>
          </li>
        ))}
      </ul>
      {!filtered.length && (
        <p className="p-10 text-center text-sm text-slate-500">
          {query ? "Eşleşme bulunamadı." : "Henüz kayıt yok."}
        </p>
      )}
      <Pagination
        page={current}
        pageSize={15}
        totalItems={filtered.length}
        onPageChange={go}
      />
      {edit !== false && (
        <Editor
          record={edit}
          kind={kind}
          regions={regions}
          types={types}
          close={() => open(false)}
          save={refresh}
        />
      )}
    </section>
  );
}
export default function Definitions() {
  const { data, failed, reload } = useDefinitions(false);
  const [tab, select] = useState("ozellik");
  return (
    <div className="min-w-0 space-y-5">
      <PageBanner
        icon={Layers}
        title="Emlak Tanımları"
        eyebrow="Portföy yönetimi"
        scene="settings"
        description="Villaların ortak özelliklerini, çevredeki yerleri ve yeni kayıtların varsayılanlarını yönetin."
      />
      <div className="flex flex-wrap gap-1 rounded-2xl border border-slate-200 bg-white p-2 shadow-sm">
        {Object.entries(sections).map(([key, [name, Glyph]]) => (
          <button
            key={key}
            aria-pressed={tab === key}
            onClick={() => select(key)}
            className={
              "inline-flex grow basis-36 items-center justify-center gap-2 whitespace-nowrap rounded-xl px-3 py-3 text-sm font-semibold " +
              (tab === key
                ? "bg-blue-50 text-blue-700"
                : "text-slate-600 hover:bg-slate-50")
            }
          >
            <Glyph size={16} />
            {name}
          </button>
        ))}
      </div>
      {failed && <Retry reload={reload} />}
      {tab === "ozellik" ? (
        <Features
          groups={data?.gruplar?.map((x) => ({ value: x.id, label: x.ad }))}
        />
      ) : data ? (
        <Panel key={tab} kind={tab} data={data} refresh={reload} />
      ) : (
        !failed && <p className={note}>Tanımlar yükleniyor…</p>
      )}
    </div>
  );
}
