"use client";
import { useState } from "react";
import Link from "next/link";
import {
  Search,
  ArrowUpRight,
  FileText,
  Wallet,
  Percent,
  ReceiptText,
  ChevronRight,
} from "lucide-react";
import Pagination from "@/components/common/Pagination";
import {
  card,
  field,
  label,
  primary,
  secondary,
  Loading,
  Empty,
  useInvoice,
  Message,
  Status,
} from "./ui";
import {
  money,
  stages,
  date,
  docType,
  answer,
  answers,
  supplier,
  pending,
} from "./model";
import Incoming from "./Incoming";

function Summary() {
  const q = useInvoice("/ozet", undefined, { refetchInterval: 120000 });
  if (!q.data || q.isError) return <Loading query={q} />;
  const { belge: b, ilk, son } = q.data;
  const stats = [
    ["Belge", b.adet, FileText, "bg-blue-50 text-blue-700"],
    ["Matrah", money(b.matrah), Wallet, "bg-indigo-50 text-indigo-700"],
    ["KDV", money(b.kdv), Percent, "bg-amber-50 text-amber-700"],
    ["KDV dahil", money(b.toplam), ReceiptText, "bg-teal-50 text-teal-700"],
  ];
  return (
    <section>
      <div className="mb-2 flex flex-wrap justify-between gap-1 text-xs text-slate-500">
        <span className="font-semibold">
          Bu ay · İletilen, imzalanan veya raporlanan belgeler
        </span>
        <span>
          {date(ilk)} – {date(son)}
        </span>
      </div>
      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        {stats.map(([name, value, Icon, color]) => (
          <div
            className={
              card + " flex flex-wrap items-center gap-2 p-3 sm:gap-3 sm:p-4"
            }
            key={name}
          >
            <span
              className={"grid size-10 place-items-center rounded-xl " + color}
            >
              <Icon size={19} />
            </span>
            <div className="min-w-0">
              <div className="text-xs font-medium text-slate-500">{name}</div>
              <div className="mt-1 text-base font-bold tracking-tight tabular-nums [overflow-wrap:anywhere] sm:text-xl">
                {value}
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
const headers = {
  giden: ["Alıcı / Belge no", "Tarih", "Tür", "Durum", "KDV dahil", ""],
  bekleyen: ["Rezervasyon", "Emlak", "Konaklama", "Gece", "Komisyon", ""],
  gelen: ["Gönderen / Belge no", "Tarih", "Senaryo", "Yanıt", "Ödenecek", ""],
};
const pageSize = 20;
export default function Lists({ tab, cfg }) {
  const [page, setPage] = useState(1);
  const [filter, setFilter] = useState({});
  const [selected, setSelected] = useState(null);
  const incoming = tab === "gelen",
    waiting = tab === "bekleyen",
    out = tab === "giden";
  const q = useInvoice(
    incoming ? "/gelen" : waiting ? "/bekleyenler" : "",
    { sayfa: page, boyut: pageSize, ...filter },
    {
      refetchInterval: (query) =>
        out && query.state.data?.kayitlar?.some((x) => pending(x.asama))
          ? 60000
          : false,
    },
  );
  const rows = incoming ? q.data?.data : q.data?.kayitlar;
  const total = incoming ? q.data?.totalCount : q.data?.toplam;
  function apply(event) {
    event.preventDefault();
    setFilter(
      Object.fromEntries(
        [...new FormData(event.currentTarget)]
          .map(([k, v]) => [k, v.trim()])
          .filter(([, v]) => v),
      ),
    );
    setPage(1);
  }
  return (
    <>
      {out && <Summary />}
      {waiting && (
        <Message tone="info">
          Pozitif komisyonlu, onaylı veya tamamlanmış rezervasyonlar listelenir.
          Fatura tutarı KDV dahil komisyondur.
        </Message>
      )}
      <section className={card + " overflow-hidden"}>
        {out && (
          <form
            onSubmit={apply}
            className="flex flex-wrap items-end gap-3 border-b border-slate-100 p-4"
          >
            <label className={label + " min-w-40 flex-[2]"}>
              Fatura ara
              <input
                className={field}
                name="ara"
                placeholder="Alıcı, numara veya ETTN"
                maxLength={200}
              />
            </label>
            <label className={label + " min-w-36 flex-1"}>
              Durum
              <select name="asama" className={field}>
                <option value="">Tüm durumlar</option>
                {Object.entries(stages).map(([key, name]) => (
                  <option value={key} key={key}>
                    {name}
                  </option>
                ))}
              </select>
            </label>
            <label className={label + " flex-auto"}>
              Başlangıç
              <input type="date" name="baslangic" className={field} />
            </label>
            <label className={label + " flex-auto"}>
              Bitiş
              <input type="date" name="bitis" className={field} />
            </label>
            <button className={primary}>
              <Search size={16} />
              Ara
            </button>
            <button
              className={secondary}
              type="reset"
              onClick={() => {
                setFilter({});
                setPage(1);
              }}
            >
              Temizle
            </button>
          </form>
        )}
        {q.isError || !q.data ? (
          <Loading query={q} />
        ) : !incoming && q.data.ortam !== cfg.ortam ? (
          <Message>Ortam değişti. Sayfayı yeniden yükleyin.</Message>
        ) : !Array.isArray(rows) ? (
          <Message>Belge listesi okunamadı.</Message>
        ) : (
          <>
            {rows.length === 0 ? (
              <Empty>
                {waiting
                  ? "Fatura bekleyen rezervasyon yok."
                  : incoming
                    ? "Gelen e-Fatura yok."
                    : "Bu ölçütlere uygun belge yok."}
              </Empty>
            ) : (
              <div
                role="region"
                aria-label="Fatura kayıtları"
                className="overflow-x-auto"
              >
                <table className="w-full md:min-w-[770px] text-left text-sm max-md:block">
                  <thead className="max-md:sr-only bg-slate-50 text-xs text-slate-500">
                    <tr>
                      {headers[tab].map((h, i) => (
                        <th
                          key={h}
                          className={
                            "px-4 py-3 " + (i >= 4 ? "text-right" : "")
                          }
                        >
                          {h || <span className="sr-only">İşlem</span>}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="max-md:block divide-y divide-slate-100">
                    {rows.map((r) => {
                      const href = waiting
                        ? "/faturalar?rezervasyon=" + r.id
                        : "/faturalar?id=" + r.id;
                      const name = incoming
                        ? supplier(r.accountingSupplierParty)
                        : r.aliciAdi;
                      const number = incoming
                        ? r.documentNumber
                        : r.numara || "Kayıt #" + r.id;
                      const response = answer(r);
                      return (
                        <tr
                          key={r.id}
                          className="hover:bg-blue-50/40 max-md:grid max-md:grid-cols-2 max-md:items-center max-md:gap-2 max-md:p-4 max-md:[&>td]:p-0 max-md:[&>td:nth-child(even)]:text-right max-md:[&>td:nth-child(5)]:text-left"
                        >
                          {waiting ? (
                            <>
                              <td className="px-4 py-4 font-semibold">
                                <span className="md:hidden">Rez. </span>#{r.id}
                              </td>
                              <td className="px-4">
                                <span className="md:hidden">Emlak </span>#
                                {r.emlakId}
                              </td>
                              <td className="px-4">
                                {date(r.girisTarihi)} – {date(r.cikisTarihi)}
                              </td>
                              <td className="px-4">
                                {Math.round(
                                  (Date.parse(r.cikisTarihi) -
                                    Date.parse(r.girisTarihi)) /
                                    86400000,
                                )}
                                <span className="md:hidden"> gece</span>
                              </td>
                              <td className="px-4 text-right font-bold">
                                {money(r.komisyonTutari)}
                              </td>
                            </>
                          ) : (
                            <>
                              <td className="md:max-w-64 max-md:min-w-0 px-4 py-4">
                                <div
                                  className="truncate font-semibold"
                                  title={name}
                                >
                                  {name}
                                </div>
                                <div className="mt-1 text-xs text-slate-500 [overflow-wrap:anywhere]">
                                  {number}
                                  {r.rezervasyonId
                                    ? " · Rez. #" + r.rezervasyonId
                                    : ""}
                                </div>
                              </td>
                              <td className="px-4">
                                {date(incoming ? r.issueDate : r.tarih)}
                              </td>
                              <td className="px-4 text-xs font-medium">
                                {incoming ? r.profileId : docType(r.belge)}
                              </td>
                              <td className="px-4">
                                {incoming ? (
                                  answers[response] || response || "—"
                                ) : (
                                  <Status stage={r.asama} />
                                )}
                              </td>
                              <td className="whitespace-nowrap px-4 text-right font-bold">
                                {incoming
                                  ? money(
                                      r.payableAmount,
                                      r.documentCurrencyCode,
                                    )
                                  : money(r.toplam)}
                              </td>
                            </>
                          )}
                          <td className="px-4 py-2 text-right">
                            {incoming ? (
                              <button
                                className={secondary}
                                onClick={() => setSelected(r)}
                              >
                                Detay <ChevronRight size={15} />
                              </button>
                            ) : (
                              <Link
                                href={href}
                                prefetch={false}
                                className={secondary}
                              >
                                {waiting ? "Fatura hazırla" : "Detay"}{" "}
                                <ArrowUpRight size={15} />
                              </Link>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
            <Pagination
              page={page}
              pageSize={pageSize}
              totalItems={total ?? rows.length}
              onPageChange={setPage}
            />
          </>
        )}
      </section>
      {selected && (
        <Incoming
          row={selected}
          cfg={cfg}
          close={() => setSelected(null)}
          refresh={() => q.refetch()}
        />
      )}
    </>
  );
}
