"use client";
import { useContext, useState } from "react";
import { Plus } from "lucide-react";
import api from "@/app/lib/apiClient";
import { note } from "@/components/tanim/common";
import {
  Btn,
  Catalog,
  Choice,
  error,
  Field,
  grid,
  muted,
  Notice,
  Tabs,
  Toggle,
} from "./ui";

export default function QuickList({ onCreate, onCancel }) {
  const c = useContext(Catalog);
  const [draft, update] = useState({
    ad: "",
    slug: "",
    mod: "manuel",
    ozellikler: [],
    villalar: [],
    tumu: false,
  });
  const [busy, wait] = useState(false);
  const [err, report] = useState("");
  const set = (patch) => update((old) => ({ ...old, ...patch }));
  const manual = draft.mod !== "oto";
  const automatic = draft.mod !== "manuel";
  const villas = c.villalar.filter((v) => v.yayinda && v.slug);
  const ready =
    draft.ad.trim() &&
    ((manual && draft.villalar.length) ||
      (automatic && draft.ozellikler.length));

  async function create() {
    if (!ready || busy) return;
    report("");
    wait(true);
    c.upload(1);
    try {
      const { data } = await api.post("/web/liste", {
        ad: draft.ad.trim(),
        aktif: true,
        seo: { slug: draft.slug.trim() },
        filtre: {
          mod: draft.mod,
          ozellikler: automatic ? draft.ozellikler : [],
          tumu: draft.tumu,
        },
        uyeler: manual
          ? draft.villalar.map((id, i) => ({ id, durum: "dahil", sira: i + 1 }))
          : [],
      });
      onCreate({
        id: data.id,
        tur: "liste",
        ad: data.ad,
        slug: data.seo.slug,
        aktif: data.aktif,
        ozet: data.ozet,
      });
    } catch (e) {
      report(error(e));
    } finally {
      wait(false);
      c.upload(-1);
    }
  }
  return (
    <fieldset className={muted} disabled={busy}>
      <h3 className="font-semibold text-slate-900">
        Bağımsız villa listesi oluştur
      </h3>
      <div className={grid}>
        <Field
          f={draft}
          set={set}
          t="Liste adı"
          k="ad"
          maxLength={180}
          placeholder="Popüler Villalar"
        />
        <Field
          f={draft}
          set={set}
          t="Sayfa adresi (slug)"
          k="slug"
          maxLength={160}
          placeholder="Boş bırakırsanız addan üretilir"
        />
      </div>
      <Tabs
        value={draft.mod}
        data={{
          manuel: "Elle seç",
          oto: "Özelliğe göre",
          karma: "İkisini birleştir",
        }}
        set={(mod) => set({ mod })}
      />
      {automatic && (
        <>
          <Choice
            t="Emlak özellikleri"
            items={c.ozellikler}
            selected={draft.ozellikler}
            onChange={(ozellikler) => set({ ozellikler })}
          />
          <Toggle checked={draft.tumu} onChange={(tumu) => set({ tumu })}>
            Seçilen özelliklerin tümü bulunsun
          </Toggle>
          <p className={note}>
            İşaretlemezseniz herhangi bir özellik yeterli. Yeni yayımlanan
            villalar da otomatik eklenir.
          </p>
        </>
      )}
      {manual && (
        <Choice
          t={
            automatic
              ? "Ek olarak dahil edilecek villalar"
              : "Yayındaki villalar"
          }
          items={villas}
          order
          selected={draft.villalar}
          onChange={(villalar) => set({ villalar })}
        />
      )}
      <Notice bad>{err}</Notice>
      <p className={note}>
        Oluşturduğunuz liste hemen yayınlanır. SEO, istisnalar ve gelişmiş
        filtreleri Özel Listeler’den düzenleyebilirsiniz. Bu ekrandaki yerleşim
        için ayrıca Kaydet’e basın.
      </p>
      <div className="flex flex-wrap gap-2">
        <Btn disabled={!ready || busy} onClick={create}>
          <Plus size={15} />
          {busy ? "Oluşturuluyor…" : "Listeyi yayınla ve ekle"}
        </Btn>
        <Btn onClick={onCancel}>Vazgeç</Btn>
      </div>
    </fieldset>
  );
}
