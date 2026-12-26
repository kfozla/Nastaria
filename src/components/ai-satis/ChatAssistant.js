"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  Sparkles,
  X,
  RefreshCw,
  UserRoundCheck,
  Bot,
  ArrowDownToLine,
  Settings2,
} from "lucide-react";
import {
  settingsQuery,
  getChat,
  chatKey,
  takeOver,
} from "@/app/services/aiSatis.service";
import {
  panel,
  primary,
  secondary,
  ErrorBox,
  Busy,
  Context,
  states,
  stamp,
} from "./ui";

export function useSalesChat(conversation) {
  return useQuery({
    queryKey: [
      "operations",
      conversation?.platform,
      "ai-satis",
      conversation?.id,
    ],
    queryFn: ({ signal }) => getChat(conversation, signal),
    enabled: !!conversation?.conversationId,
    retry: false,
    staleTime: 0,
    refetchInterval: (q) => (q.state.error ? false : 15000),
  });
}
function displayMode(data, info) {
  if (!data || !info) return "Durum alınamadı";
  if (data.manuel) return "Personelde";
  if (!data.izinli) return "İzin dışı";
  if (!info.acik || data.mod === "Kapali") return "Kapalı";
  if (!info.modelHazir) return "Model eksik";
  if (data.mod === "Otomatik" && info.canli) return "Otomatik";
  return "Öneri";
}

export default function ChatAssistant({
  chat,
  conversation,
  draft,
  onUse,
  sending,
}) {
  const client = useQueryClient();
  const dialog = useRef(null);
  const [confirm, setConfirm] = useState(null);
  const settings = useQuery({ ...settingsQuery, refetchInterval: 60000 });
  const { data } = chat;
  const mode = displayMode(data, settings.data);
  const online = mode === "Otomatik";
  const suggestion = mode === "Öneri" && !chat.error ? data?.oneri : null;
  const handoff = useMutation({
    mutationFn: (manual) => takeOver(conversation, manual),
    onSuccess: async () => {
      setConfirm(null);
      await client.invalidateQueries({
        queryKey: [
          "operations",
          conversation.platform,
          "ai-satis",
          conversation.id,
        ],
      });
    },
  });
  function refresh() {
    chat.refetch();
    settings.refetch();
  }
  function openPanel() {
    setConfirm(null);
    if (!handoff.isPending) handoff.reset();
    dialog.current.showModal();
    refresh();
  }
  function close() {
    dialog.current.close();
  }
  function insert() {
    if (
      draft.trim() &&
      !window.confirm(
        "Mevcut taslağın yerine asistan önerisini kullanmak istiyor musunuz?",
      )
    )
      return;
    onUse(suggestion);
    close();
  }
  return (
    <>
      <div className="flex shrink-0 flex-wrap items-center justify-between gap-1 border-b border-slate-200 bg-slate-50 px-3 py-1.5">
        <button
          type="button"
          aria-haspopup="dialog"
          className="flex min-h-8 items-center gap-1.5 rounded-lg px-1.5 text-xs font-semibold text-slate-700 hover:bg-white"
          onClick={openPanel}
        >
          <Sparkles size={15} className="text-teal-700" />
          Asistan
          <span
            className={
              "rounded-full px-2 py-1 " +
              (online
                ? "bg-teal-100 text-teal-800"
                : data?.manuel
                  ? "bg-amber-100 text-amber-800"
                  : "bg-slate-200 text-slate-700")
            }
          >
            {chat.isPending || settings.isPending
              ? "…"
              : chat.error || settings.error
                ? "Kontrol et"
                : mode}
          </span>
        </button>
        <button
          type="button"
          className="min-h-8 px-2 text-xs font-semibold text-blue-700 hover:underline"
          onClick={openPanel}
        >
          {suggestion ? "Öneriyi gör" : "Yönet"}
        </button>
      </div>
      <dialog
        aria-labelledby="ai-chat-title"
        ref={dialog}
        className="fixed inset-y-0 right-0 left-auto m-0 h-dvh max-h-dvh w-[440px] max-w-full bg-slate-50 text-slate-900 shadow-2xl backdrop:bg-slate-950/40"
        onClick={(e) => {
          if (e.target === e.currentTarget) close();
        }}
      >
        <div className="min-h-full">
          <header className="sticky top-0 z-10 flex items-center gap-3 border-b border-slate-200 bg-white p-5">
            <Bot size={22} className="text-teal-700" />
            <div className="min-w-0 flex-1">
              <h2 id="ai-chat-title" className="font-bold">
                Sohbet asistanı
              </h2>
              <p className="truncate text-xs text-slate-500">
                {conversation.customerName} · {chatKey(conversation)}
              </p>
            </div>
            <button
              type="button"
              aria-label="Sohbet durumunu yenile"
              className="p-2"
              onClick={refresh}
            >
              <RefreshCw
                size={16}
                className={chat.isFetching ? "animate-spin" : ""}
              />
            </button>
            <button
              type="button"
              aria-label="Asistanı kapat"
              className="p-2"
              onClick={close}
            >
              <X size={20} />
            </button>
          </header>
          <div className="space-y-4 p-4">
            {chat.isPending && <Busy />}
            <ErrorBox error={chat.error || settings.error} retry={refresh} />
            {data && (
              <>
                <section className={panel + " space-y-3 p-4 text-sm"}>
                  <div className="flex flex-wrap justify-between gap-2 font-bold">
                    <span>{mode}</span>
                    <span className="text-xs font-medium text-slate-500">
                      {data.izinli ? "İzinli sohbet" : "İzin listesinde yok"}
                    </span>
                  </div>
                  {data.sebep && (
                    <p className="break-words text-sm text-amber-800">
                      {data.sebep}
                    </p>
                  )}
                  <p className="text-xs leading-5 text-slate-600">
                    {!data.izinli
                      ? "Yapay Zekâ Ayarları bölümünde " +
                        chatKey(conversation) +
                        " sohbetine izin verilmeli."
                      : data.manuel
                        ? "Asistan bu sohbet için duraklatıldı."
                        : online
                          ? "Yanıtlar müşteriye doğrudan gönderilir. Personel mesaj yazdığında asistan durur."
                          : mode === "Öneri"
                            ? "Öneriyi düzenleyip sohbetten gönderebilirsiniz. Personel yanıtından sonra asistan durur."
                            : "Kanal ve yapay zekâ ayarlarını kontrol edin."}
                  </p>
                  <ErrorBox error={handoff.error} />
                  {confirm === null ? (
                    <button
                      type="button"
                      disabled={
                        sending ||
                        handoff.isPending ||
                        chat.isFetching ||
                        !!chat.error
                      }
                      className={secondary + " w-full"}
                      onClick={() => setConfirm(!data.manuel)}
                    >
                      {data.manuel ? (
                        <Bot size={16} />
                      ) : (
                        <UserRoundCheck size={16} />
                      )}
                      {data.manuel
                        ? data.izinli &&
                          settings.data?.acik &&
                          data.mod !== "Kapali"
                          ? "Asistana geri ver"
                          : "Manuel modu kapat"
                        : "Sohbeti devral"}
                    </button>
                  ) : (
                    <div className="space-y-3 rounded-xl bg-amber-50 p-3">
                      <p className="text-xs leading-5 text-amber-950">
                        Görüşme belleği ve öneri sıfırlanır.{" "}
                        {confirm
                          ? "Asistan bu sohbette durur."
                          : "Yeni mesajlar kanal ayarlarına göre işlenir. Otomatik modda gerçek yanıt gönderilebilir."}
                      </p>
                      <div className="flex flex-wrap gap-2">
                        <button
                          type="button"
                          className={secondary}
                          onClick={() => setConfirm(null)}
                          disabled={handoff.isPending}
                        >
                          Vazgeç
                        </button>
                        <button
                          type="button"
                          className={primary}
                          disabled={
                            handoff.isPending ||
                            chat.isFetching ||
                            !!chat.error ||
                            sending ||
                            confirm === data.manuel
                          }
                          onClick={() => handoff.mutate(confirm)}
                        >
                          {confirm ? "Devral" : "Devam et"}
                        </button>
                      </div>
                    </div>
                  )}
                </section>
                {suggestion && (
                  <section className="space-y-3 rounded-2xl border border-teal-200 bg-teal-50 p-4">
                    <h3 className="text-sm font-bold text-teal-900">
                      Yanıt önerisi
                    </h3>
                    <p className="whitespace-pre-wrap text-sm leading-6 [overflow-wrap:anywhere]">
                      {suggestion}
                    </p>
                    <button
                      type="button"
                      className={primary}
                      disabled={
                        sending ||
                        handoff.isPending ||
                        chat.isFetching ||
                        !!settings.error
                      }
                      onClick={insert}
                    >
                      <ArrowDownToLine size={16} />
                      Mesaj kutusuna al
                    </button>
                  </section>
                )}
                <section className={panel + " space-y-3 p-4"}>
                  <h3 className="text-sm font-bold">Müşteri tercihleri</h3>
                  <Context data={data} />
                </section>
                <section className={panel + " p-4"}>
                  <h3 className="mb-3 text-sm font-bold">Son işlemler</h3>
                  {!data.gecmis?.length && (
                    <p className="text-xs text-slate-500">Henüz işlem yok.</p>
                  )}
                  {data.gecmis?.map((row) => (
                    <div
                      key={row.id}
                      className="border-t border-slate-100 py-2 text-xs leading-5"
                    >
                      <p className="flex flex-wrap justify-between gap-1">
                        <strong>{states[row.durum] || row.durum}</strong>
                        <span className="text-slate-500">
                          {stamp(row.olusturmaUtc)}
                        </span>
                      </p>
                      {row.teklifId && <p>Teklif #{row.teklifId}</p>}
                      {row.rezervasyonId && (
                        <p>Rezervasyon #{row.rezervasyonId}</p>
                      )}
                      {row.hata && (
                        <p className="break-words text-rose-700">{row.hata}</p>
                      )}
                      {row.durum === "Belirsiz" && (
                        <p className="text-amber-800">
                          Yeniden göndermeden önce teslim durumunu ve kayıtları
                          kontrol edin.
                        </p>
                      )}
                    </div>
                  ))}
                </section>
              </>
            )}
            <Link
              href="/ai-satis"
              className={secondary + " w-full"}
              onClick={close}
            >
              <Settings2 size={16} /> Asistan ayarları
            </Link>
          </div>
        </div>
      </dialog>
    </>
  );
}
