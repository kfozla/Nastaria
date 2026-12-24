"use client";

import {
  ExpensePie,
  TopVillaChart,
} from "@/components/raporlar/RaporGrafikleri";
import {
  colsVilla,
  colsGider,
  dateTRExclusive,
} from "@/components/raporlar/raporKolonlari";
import { RaporOzeti } from "@/components/raporlar/RaporOzeti";
import { GelirDetayi } from "@/components/raporlar/GelirDetayi";
import { KonaklamaAnalizi } from "@/components/raporlar/KonaklamaAnalizi";
import { OnayAnalizi } from "@/components/raporlar/OnayAnalizi";
import { useState } from "react";
import { CircleDollarSign, Download, Receipt, TrendingUp } from "lucide-react";
import { DataTable, Section, Stat, primaryButton } from "./reportUI";
import { dateTR, dateTimeTR, money, number, percent } from "./reportUtils";

const TABS = [
  ["genel", "Genel Bakış"],
  ["finans", "Finans"],
  ["villa", "Villa Analizi"],
  ["bolge", "Bölge Analizi"],
  ["gider", "Giderler"],
  ["rezervasyon", "Rezervasyonlar"],
  ["konaklama", "Konaklama"],
  ["gelecek", "Gelecek & Eşik"],
];

export default function RaporDetay({ rapor, id, onExcel, excelLoading }) {
  const [tab, setTab] = useState("genel");
  if (!rapor) return null;
  const o = rapor.ozet || {};
  const a = rapor.rezervasyonAnalizi || {};
  const k = rapor.kapasite || {};
  const threshold = rapor.karlilikEsigi || {};
  const aylik = rapor.aylikPerformans || [];
  const villalar = rapor.villalar || [];
  const bolgeler = rapor.bolgeler || [];
  const giderler = rapor.giderler || [];
  const gelecek = rapor.gelecek || [];
  const peak = [...aylik].sort(
    (x, y) => (y.komisyon || 0) - (x.komisyon || 0),
  )[0];
  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-3 rounded-2xl border border-blue-100 bg-blue-50/50 p-4 sm:p-5">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-blue-700">
            Kayıtlı rapor #{id}
          </p>
          <h2 className="mt-1 text-xl font-bold text-slate-900">
            {rapor.raporAdi}
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            {dateTR(rapor.baslangicTarihi)} –{" "}
            {dateTRExclusive(rapor.bitisTarihi)} · Oluşturma:{" "}
            {dateTimeTR(rapor.olusturulmaTarihiUtc)}
          </p>
          {(rapor.emlakId || rapor.bolgeId) && (
            <p className="mt-1 text-xs text-amber-700">
              Filtreler: {rapor.emlakId ? `Villa #${rapor.emlakId}` : ""}{" "}
              {rapor.bolgeId ? `Bölge #${rapor.bolgeId}` : ""}
            </p>
          )}
        </div>
        <button
          className={primaryButton}
          disabled={excelLoading}
          onClick={onExcel}
        >
          <Download size={16} />
          {excelLoading ? "İndiriliyor..." : "Excel İndir"}
        </button>
      </div>
      <div className="flex gap-2 overflow-x-auto border-b border-slate-200 pb-2">
        {TABS.map(([key, label]) => (
          <button
            key={key}
            onClick={() => setTab(key)}
            className={`shrink-0 rounded-xl px-3 py-2 text-xs font-semibold sm:text-sm ${tab === key ? "bg-blue-600 text-white" : "bg-white text-slate-600 hover:bg-slate-100"}`}
          >
            {label}
          </button>
        ))}
      </div>
      {tab === "genel" && (
        <RaporOzeti
          o={o}
          aylik={aylik}
          villalar={villalar}
          rapor={rapor}
          peak={peak}
          k={k}
        />
      )}
      {tab === "finans" && <GelirDetayi o={o} aylik={aylik} />}
      {tab === "villa" && (
        <div className="space-y-5">
          <Section
            title="En Çok Komisyon Kazandıran 10 Villa"
            description="Ortak giderler düşülmemiş komisyon değerleri."
          >
            <TopVillaChart items={villalar} />
          </Section>
          <Section
            title="Tüm Villa Performansları"
            description="Sütun başlığına basarak farklı metriklere göre sıralayabilirsin."
          >
            <DataTable rows={villalar} columns={colsVilla} />
          </Section>
        </div>
      )}
      {tab === "bolge" && (
        <div className="space-y-5">
          <Section
            title="Bölgelere Göre Performans"
            description="Bölge filtresi backend'de doğrudan bağlı bölge ID'sine uygulanır."
          >
            <DataTable
              rows={bolgeler}
              columns={[
                { key: "bolgeAdi", label: "Bölge" },
                { key: "villaSayisi", label: "Villa", type: "number" },
                {
                  key: "rezervasyonSayisi",
                  label: "Rezervasyon",
                  type: "number",
                },
                { key: "satilanGece", label: "Gece", type: "number" },
                { key: "kiralamaHacmi", label: "Hacim", type: "money" },
                { key: "komisyon", label: "Komisyon", type: "money" },
              ]}
            />
          </Section>
        </div>
      )}
      {tab === "gider" && (
        <div className="space-y-5">
          <div className="grid gap-3 sm:grid-cols-3">
            <Stat
              title="Toplam Gider"
              value={money(o.toplamGider)}
              icon={Receipt}
            />
            <Stat
              title="Değişken Gider"
              value={money(o.degiskenGider)}
              icon={Receipt}
            />
            <Stat
              title="Sabit Gider"
              value={money(o.sabitGider)}
              icon={Receipt}
            />
          </div>
          <div className="grid gap-4 lg:grid-cols-2">
            <Section title="Kategori Dağılımı">
              <ExpensePie items={rapor.giderKategorileri} />
            </Section>
            <Section title="Kategori Tutarları">
              <DataTable
                rows={rapor.giderKategorileri || []}
                columns={[
                  { key: "kategori", label: "Kategori" },
                  {
                    key: "tutar",
                    label: "Toplam",
                    type: "money",
                    align: "right",
                  },
                ]}
                pageSize={10}
              />
            </Section>
          </div>
          <Section title="Tüm Gider Kayıtları">
            <DataTable rows={giderler} columns={colsGider} />
          </Section>
        </div>
      )}
      {tab === "rezervasyon" && <KonaklamaAnalizi a={a} rapor={rapor} />}
      {tab === "konaklama" && <OnayAnalizi o={o} k={k} aylik={aylik} />}
      {tab === "gelecek" && (
        <div className="space-y-5">
          <div className="grid gap-3 sm:grid-cols-3">
            {gelecek.map((g) => (
              <div
                className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
                key={g.gun}
              >
                <p className="text-sm font-bold text-slate-900">
                  Önümüzdeki {g.gun} Gün
                </p>
                <p className="mt-3 text-xs text-slate-500">Beklenen Kiralama</p>
                <p className="text-lg font-bold">{money(g.beklenenKiralama)}</p>
                <p className="mt-2 text-xs text-slate-500">Beklenen Komisyon</p>
                <p className="text-lg font-semibold text-blue-700">
                  {money(g.beklenenKomisyon)}
                </p>
                <p className="mt-2 text-xs text-slate-600">
                  {number(g.rezervasyonSayisi)} rezervasyon · {number(g.gece)}{" "}
                  gece
                </p>
              </div>
            ))}
          </div>
          <Section title="Sabit Gideri Karşılama Eşiği">
            <div className="grid gap-3 sm:grid-cols-3">
              <Stat
                title="Aylık Ortalama Sabit Gider"
                value={money(threshold.aylikOrtalamaSabitGider)}
                icon={Receipt}
              />
              <Stat
                title="Efektif Komisyon Oranı"
                value={percent(threshold.efektifKomisyonOrani)}
                icon={CircleDollarSign}
              />
              <Stat
                title="Gerekli Aylık Kiralama Hacmi"
                value={money(
                  threshold.sabitGideriKarsilamakIcinAylikKiralamaHacmi,
                )}
                icon={TrendingUp}
              />
            </div>
            <p className="mt-4 text-xs text-slate-500">{threshold.not}</p>
          </Section>
          <p className="text-xs text-slate-500">
            Gelecek 30/60/90 gün değerleri rapor tarih aralığından bağımsızdır;
            rapor oluşturulduğu anın görünümüdür.
          </p>
        </div>
      )}
      {!!rapor.hesaplamaNotlari?.length && (
        <details className="rounded-2xl border border-slate-200 bg-white p-4">
          <summary className="cursor-pointer text-sm font-semibold text-slate-700">
            Hesaplama kuralları ve önemli açıklamalar
          </summary>
          <ul className="mt-3 list-disc space-y-2 pl-5 text-xs leading-5 text-slate-600">
            {rapor.hesaplamaNotlari.map((note, i) => (
              <li key={i}>{note}</li>
            ))}
          </ul>
        </details>
      )}
    </div>
  );
}
