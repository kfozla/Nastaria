"use client";
import Link from "next/link";
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Activity, CalendarClock, Coins, Link2, RefreshCw } from "lucide-react";
import { getSummary } from "@/app/services/aiSatis.service";
import {
  panel,
  Heading,
  Busy,
  ErrorBox,
  secondary,
  states,
  num,
  stamp,
} from "./ui";

export default function Report() {
  const [days, setDays] = useState(7);
  const { data, error, isPending, isFetching, refetch } = useQuery({
    queryKey: ["ai-satis", "rapor", days],
    queryFn: ({ signal }) => getSummary(days, signal),
    retry: false,
  });
  const rows = [...(data?.durumlar ?? [])].sort((a, b) => b.adet - a.adet);
  const total = rows.reduce((a, b) => a + b.adet, 0);
  return (
    <div className={panel + " space-y-5 p-5 sm:p-6"}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Heading icon={Activity} title="Asistan kullanımı">
          {data
            ? "Başlangıç · " + stamp(data.basla) + " (Türkiye saati)"
            : "Kanal görevleri"}
        </Heading>
        <div className="flex gap-2">
          <select
            className={secondary}
            aria-label="Rapor dönemi"
            value={days}
            onChange={(e) => setDays(Number(e.target.value))}
          >
            {[1, 7, 30, 90].map((d) => (
              <option key={d} value={d}>
                Son {d} gün
              </option>
            ))}
          </select>
          <button
            className={secondary}
            aria-label="Raporu yenile"
            disabled={isFetching}
            onClick={() => refetch()}
          >
            <RefreshCw size={16} className={isFetching ? "animate-spin" : ""} />
          </button>
        </div>
      </div>
      {isPending && <Busy />}
      <ErrorBox error={error} retry={() => refetch()} />
      {data && (
        <>
          <Link
            className="inline-flex text-sm font-semibold text-blue-700"
            href="/yapay-zeka-ayarlari?tab=maliyet"
          >
            Tüm araçların kullanım ve maliyetini incele →
          </Link>
          <div className="grid gap-3 sm:grid-cols-3">
            {[
              [Link2, "Teklif linki", data.teklifler],
              [CalendarClock, "Rezervasyon talebi", data.talepler],
              [Coins, "Token kullanımı", data.token],
            ].map(([Icon, label, value]) => (
              <div
                key={label}
                className="rounded-2xl border border-slate-200 p-5"
              >
                <p className="flex items-center gap-2 text-sm font-medium text-slate-600">
                  <Icon className="text-teal-700" size={18} />
                  {label}
                </p>
                <p className="mt-3 text-2xl font-bold tabular-nums">
                  {num(value)}
                </p>
              </div>
            ))}
          </div>
          <h3 className="font-bold">Görev dağılımı · {num(total)}</h3>
          {rows.map(({ durum, adet }) => (
            <div key={durum} className="space-y-2">
              <p className="flex justify-between text-sm text-slate-700">
                <span>{states[durum] || durum}</span>
                <strong>{num(adet)}</strong>
              </p>
              <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                <div
                  className={
                    "h-full rounded-full " +
                    (["Hata", "Belirsiz"].includes(durum)
                      ? "bg-amber-500"
                      : "bg-teal-600")
                  }
                  style={{ width: (100 * adet) / Math.max(total, 1) + "%" }}
                />
              </div>
            </div>
          ))}
          {!total && (
            <p className="py-8 text-center text-sm text-slate-500">
              Bu dönemde görev kaydı yok.
            </p>
          )}
          <p className="text-xs leading-5 text-slate-500">
            WhatsApp ve Instagram toplamları gösterilir. Bir sohbette birden
            fazla görev olabilir. Deneme sohbetleri rapora girmez.
          </p>
        </>
      )}
    </div>
  );
}
