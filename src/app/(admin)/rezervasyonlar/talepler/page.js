"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  CalendarCheck2,
  CalendarDays,
  Check,
  Inbox,
  Phone,
  Search,
  Users,
  X,
} from "lucide-react";
import PageBanner, {
  BannerAction,
  RefreshAction,
} from "@/components/common/PageBanner";
import Pagination from "@/components/common/Pagination";
import RezervasyonDetailDrawer from "@/components/rezervasyon/rezervasyonDetailDrawer";
import api from "@/app/lib/apiClient";
import { getRezervasyonById } from "@/app/services/rezervasyon.service";
import {
  formatDate,
  formatMoney,
  normalizeRezervasyon,
} from "@/utils/rezervasyon";

const endpoint = "/rezervasyon-talepleri";
const filters = {
  yeni: "Yeni",
  islendi: "İşleme alınanlar",
  iptal: "İptal edilenler",
  hepsi: "Tümü",
};
const action =
  "inline-flex min-h-10 items-center justify-center gap-1.5 rounded-xl px-3 text-sm font-semibold disabled:opacity-50";
const dateFormat = new Intl.DateTimeFormat("tr-TR", {
  day: "numeric",
  month: "short",
  hour: "2-digit",
  minute: "2-digit",
  timeZone: "Europe/Istanbul",
});
function dateTime(value) {
  return dateFormat.format(
    new Date(/Z$|[+-]\d\d:\d\d$/.test(value) ? value : value + "Z"),
  );
}
const pageSize = 15;
export default function Talepler() {
  const [tab, setTab] = useState("yeni");
  const [term, setTerm] = useState("");
  const [page, setPage] = useState(1);
  const [version, refresh] = useState(0);
  const [result, setResult] = useState(null);
  const [error, fail] = useState("");
  const [success, done] = useState(null);
  const [busy, setBusy] = useState(false);
  const [detail, setDetail] = useState(null);
  const lock = useRef(false);
  const key = JSON.stringify([tab, term, page, version]);
  const loading = result?.key !== key;
  useEffect(() => {
    const controller = new AbortController();
    const timer = setTimeout(
      async () => {
        try {
          const { data } = await api.get(endpoint, {
            params: {
              durum: tab,
              ara: term.trim() || undefined,
              sayfa: page,
              adet: pageSize,
            },
            signal: controller.signal,
          });
          if (controller.signal.aborted) return;
          if (page > 1 && !data.liste.length) {
            setPage(Math.max(1, Math.ceil(data.toplam / pageSize)));
            return;
          }
          setResult({ key, ...data });
        } catch (e) {
          if (!controller.signal.aborted)
            setResult({
              key,
              error:
                e.response?.data?.message ||
                "Talepler yüklenemedi. Listeyi yenileyin.",
            });
        }
      },
      term ? 250 : 0,
    );
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [key, tab, term, page]);

  async function change(item, cancel) {
    if (lock.current) return;
    const summary =
      item.villa +
      " · " +
      item.ad +
      " " +
      item.soyad +
      " · " +
      formatMoney(item.toplam);
    if (
      !window.confirm(
        summary +
          "\n\n" +
          (cancel
            ? "Bu talep iptal edilsin mi?"
            : "Beklemede durumunda bir rezervasyon oluşturulsun mu? Bu işlem rezervasyonu onaylamaz."),
      )
    )
      return;
    lock.current = true;
    setBusy(true);
    fail("");
    done(null);
    try {
      const { data } = await api.post(
        endpoint + "/" + item.id + (cancel ? "/iptal" : "/isleme-al"),
      );
      done({
        villa: item.villa,
        id: data.rezervasyonId,
        text: cancel
          ? "Talep iptal edildi."
          : "Talep işleme alındı. Rezervasyonu listeden takip edebilirsiniz.",
      });
    } catch (e) {
      fail(
        e.response?.data?.message ||
          "İşlem sonucu alınamadı. Tekrar denemeden önce listeyi kontrol edin.",
      );
    } finally {
      refresh((v) => v + 1);
      lock.current = false;
      setBusy(false);
    }
  }

  async function show(id, villa) {
    if (lock.current) return;
    lock.current = true;
    setBusy(true);
    fail("");
    try {
      setDetail({
        ...normalizeRezervasyon(await getRezervasyonById(id)),
        emlakAdi: villa,
      });
    } catch {
      fail("Rezervasyon bilgileri yüklenemedi.");
    } finally {
      lock.current = false;
      setBusy(false);
    }
  }
  const open = (id, villa) => (
    <button
      type="button"
      disabled={busy}
      onClick={() => show(id, villa)}
      className={action + " bg-blue-50 text-blue-700 hover:bg-blue-100"}
    >
      Rezervasyon #{id}
      <ArrowUpRight size={16} />
    </button>
  );

  return (
    <div className="space-y-5">
      <PageBanner
        title="Rezervasyon Talepleri"
        eyebrow="Müşteri sitesi"
        icon={Inbox}
        description="İşleme aldığınız talepler Beklemede durumuyla rezervasyon listesine eklenir."
      >
        <BannerAction href="/rezervasyonlar" icon={CalendarCheck2}>
          Rezervasyonlar
        </BannerAction>
        <RefreshAction
          loading={loading}
          disabled={busy}
          onClick={() => {
            fail("");
            refresh((x) => x + 1);
          }}
        />
      </PageBanner>
      {(error || result?.error) && (
        <p
          role="alert"
          className="rounded-xl bg-rose-50 p-4 text-sm text-rose-800"
        >
          {error || result.error}
        </p>
      )}
      {success && (
        <div
          role="status"
          className="flex flex-wrap items-center gap-2 rounded-xl border border-teal-200 bg-teal-50 px-4 py-3 text-sm text-teal-900"
        >
          <Check size={18} />
          {success.text}
          {success.id && open(success.id, success.villa)}
          <button
            type="button"
            onClick={() => done(null)}
            aria-label="Bildirimi kapat"
            className="ml-auto p-1"
          >
            <X size={16} />
          </button>
        </div>
      )}
      <section className="min-w-0 rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 p-4">
          <div className="flex flex-wrap gap-1">
            {Object.entries(filters).map(([value, label]) => (
              <button
                type="button"
                key={value}
                disabled={busy}
                aria-pressed={tab === value}
                onClick={() => {
                  setPage(1);
                  setTab(value);
                  fail("");
                  done(null);
                }}
                className={
                  action +
                  (tab === value
                    ? " bg-blue-50 text-blue-700"
                    : " text-slate-600 hover:bg-slate-50")
                }
              >
                {label}
                {value === "yeni" && result?.yeni != null && (
                  <span className="rounded-md bg-white px-1.5 text-xs text-blue-700">
                    {result.yeni}
                  </span>
                )}
              </button>
            ))}
          </div>
          <label className="flex min-h-10 w-full items-center gap-2 rounded-xl border border-slate-200 px-3 text-slate-400 focus-within:border-blue-400 md:w-80">
            <Search size={17} />
            <input
              aria-label="Talep ara"
              type="search"
              className="min-w-0 flex-1 text-sm text-slate-800 outline-none"
              maxLength={100}
              placeholder="Talep no, villa, isim veya telefon"
              value={term}
              onChange={(e) => {
                setTerm(e.target.value);
                setPage(1);
              }}
            />
          </label>
        </div>
        {loading ? (
          <div
            className="p-10 text-center text-sm text-slate-500"
            role="status"
          >
            Talepler yükleniyor…
          </div>
        ) : result.error ? null : !result.liste.length ? (
          <div className="p-12 text-center text-slate-500">
            <Inbox size={34} className="mx-auto mb-3 text-slate-300" />
            <p className="text-sm">
              {term
                ? "Aramanızla eşleşen talep yok."
                : tab === "yeni"
                  ? "Yeni rezervasyon talebi yok."
                  : "Bu grupta talep yok."}
            </p>
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {result.liste.map((x) => (
              <article
                key={x.id}
                className="p-4 transition hover:bg-slate-50/60 sm:p-5"
              >
                <div className="mb-3 flex flex-wrap items-center gap-2 text-xs text-slate-500">
                  <span className="font-mono font-medium text-slate-700">
                    {x.kod}
                  </span>
                  · {dateTime(x.olusturmaUtc)}
                  <span
                    className={
                      "rounded-full px-2.5 py-1 font-semibold " +
                      (x.durum === "yeni"
                        ? "bg-amber-50 text-amber-800"
                        : x.durum === "islendi"
                          ? "bg-teal-50 text-teal-800"
                          : "bg-slate-100 text-slate-600")
                    }
                  >
                    {
                      {
                        yeni: "Yeni",
                        islendi: "İşleme alındı",
                        iptal: "İptal edildi",
                      }[x.durum]
                    }
                  </span>
                </div>
                <div className="grid items-center gap-4 text-sm text-slate-600 md:grid-cols-2 xl:grid-cols-[1fr_1.3fr_1fr_auto]">
                  <div className="min-w-0 wrap-anywhere">
                    <p className="mb-1 font-semibold text-slate-900">
                      {x.ad} {x.soyad}
                    </p>
                    <a
                      href={"tel:" + x.telefon}
                      className="inline-flex items-center gap-1.5 text-blue-700"
                    >
                      <Phone size={14} />
                      {x.telefon}
                    </a>
                    {x.email && <p>{x.email}</p>}
                  </div>
                  <div className="min-w-0">
                    <Link
                      href={"/emlaklar/" + x.emlakId + "/takvim"}
                      className="inline-flex gap-1 font-semibold text-slate-900 hover:text-blue-700"
                    >
                      {x.villa}
                      <ArrowUpRight size={16} />
                    </Link>
                    <div className="mt-1 flex flex-wrap items-center gap-1.5 text-xs">
                      <CalendarDays size={14} />
                      {formatDate(x.giris)} – {formatDate(x.cikis)}
                      <Users size={14} />
                      {x.kisi} kişi
                    </div>
                  </div>
                  <div>
                    <p className="text-base font-bold tabular-nums text-slate-900">
                      {formatMoney(x.toplam)}
                    </p>
                    <p className="text-xs">
                      {x.temizlik > 0
                        ? formatMoney(x.temizlik) + " temizlik dahil"
                        : "Ek temizlik ücreti yok"}
                    </p>
                    {x.depozito > 0 && (
                      <p className="text-xs">
                        Depozito ayrıca {formatMoney(x.depozito)}
                      </p>
                    )}
                  </div>
                  <div className="flex flex-wrap items-center gap-2 xl:justify-end">
                    {x.durum === "yeni" ? (
                      <>
                        <button
                          type="button"
                          disabled={busy}
                          className={
                            action +
                            " border border-slate-200 text-rose-700 hover:bg-rose-50"
                          }
                          onClick={() => change(x, true)}
                        >
                          İptal et
                        </button>
                        <button
                          type="button"
                          disabled={busy}
                          className={
                            action + " bg-blue-600 text-white hover:bg-blue-700"
                          }
                          onClick={() => change(x, false)}
                        >
                          <Check size={16} /> İşleme al
                        </button>
                      </>
                    ) : x.rezervasyonId ? (
                      open(x.rezervasyonId, x.villa)
                    ) : (
                      x.islemUtc && (
                        <span className="text-xs">{dateTime(x.islemUtc)}</span>
                      )
                    )}
                  </div>
                </div>
                {x.not && (
                  <p className="mt-3 rounded-lg bg-slate-50 px-3 py-2 text-sm whitespace-pre-wrap wrap-anywhere text-slate-600">
                    <span className="font-medium text-slate-800">
                      Misafir notu ·{" "}
                    </span>
                    {x.not}
                  </p>
                )}
              </article>
            ))}
          </div>
        )}
        {!loading && result?.toplam > 0 && (
          <Pagination
            page={page}
            pageSize={pageSize}
            totalItems={result.toplam}
            onPageChange={setPage}
            disabled={busy}
          />
        )}
      </section>
      <RezervasyonDetailDrawer
        reservation={detail}
        emlakName={detail?.emlakAdi}
        onClose={() => setDetail(null)}
      />
    </div>
  );
}
