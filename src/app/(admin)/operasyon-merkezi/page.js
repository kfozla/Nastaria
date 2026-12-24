"use client";

import PageBanner from "@/components/common/PageBanner";
import { Headset as BannerIcon } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { createOperationsConnection } from "@/app/lib/operationsSignalR";
import { sendConversationMessage } from "@/app/lib/operationsMessaging";
import {
  usePlatformConversations,
  useOperationsMessages,
} from "@/hooks/useOperationsInbox";
import ConversationList from "@/components/operasyon-merkezi/conversationList";
import ChatWindow from "@/components/operasyon-merkezi/chatWindow";
import CustomerDetails from "@/components/operasyon-merkezi/customerDetails";

const hasRealtime = Boolean(process.env.NEXT_PUBLIC_SIGNALR_URL);

export default function OperationCenterPage() {
  const queryClient = useQueryClient();
  const [selected, setSelected] = useState(null);
  const [filter, setFilter] = useState("all");
  const [realtimeStatus, setRealtimeStatus] = useState(
    hasRealtime ? "connecting" : "disconnected",
  );
  const [sending, setSending] = useState(false);

  // Her platformun cursor'ı bağımsızdır.
  const whatsappQuery = usePlatformConversations("whatsapp");
  const instagramQuery = usePlatformConversations("instagram");

  const conversations = useMemo(() => {
    const unique = new Map();
    for (const data of [whatsappQuery.data, instagramQuery.data]) {
      for (const page of data?.pages ?? []) {
        for (const item of page.items) unique.set(item.id, item);
      }
    }
    return [...unique.values()].sort((a, b) => {
      const timeA = new Date(a.lastMessageAt || 0).getTime();
      const timeB = new Date(b.lastMessageAt || 0).getTime();
      return timeB - timeA || b.id.localeCompare(a.id);
    });
  }, [whatsappQuery.data, instagramQuery.data]);

  const activeConversation =
    conversations.find((item) => item.id === selected?.id) ?? selected;
  const messagesQuery = useOperationsMessages(activeConversation);

  const messages = useMemo(() => {
    const unique = new Map();
    for (const page of [...(messagesQuery.data?.pages ?? [])].reverse()) {
      for (const item of page.items) unique.set(item.id, item);
    }
    return [...unique.values()];
  }, [messagesQuery.data]);

  const relevantQueries =
    filter === "whatsapp"
      ? [whatsappQuery]
      : filter === "instagram"
        ? [instagramQuery]
        : [whatsappQuery, instagramQuery];

  const hasMore = relevantQueries.some((q) => q.hasNextPage);
  const loadingMore = relevantQueries.some((q) => q.isFetchingNextPage);
  const initialLoading = relevantQueries.every((q) => q.isPending);
  const refreshing = relevantQueries.some((q) => q.isFetching);

  function loadMoreConversations() {
    // 'Tümü' filtresinde iki kaynağı da sayfalarız.
    // Bu, her platformun cursor'ını ayrı tutar.
    return Promise.all(
      relevantQueries
        .filter((q) => q.hasNextPage && !q.isFetchingNextPage)
        .map((q) => q.fetchNextPage()),
    );
  }

  async function refreshConversations() {
    await queryClient.invalidateQueries({ queryKey: ["operations"] });
  }

  async function handleSend(text) {
    if (!activeConversation) throw new Error("Önce bir konuşma seçin.");
    if (sending) throw new Error("Mesaj gönderimi devam ediyor.");
    setSending(true);

    try {
      const result = await sendConversationMessage(activeConversation, text);
      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: [
            "operations",
            activeConversation.platform,
            "ai-satis",
            activeConversation.id,
          ],
        }),
        queryClient.invalidateQueries({
          queryKey: [
            "operations",
            activeConversation.platform,
            "messages",
            activeConversation.id,
          ],
        }),
        queryClient.invalidateQueries({
          queryKey: [
            "operations",
            activeConversation.platform,
            "conversations",
          ],
        }),
      ]);
      return result;
    } finally {
      setSending(false);
    }
  }

  useEffect(() => {
    if (!hasRealtime) return;
    let disposed = false;
    let retryTimer = null;
    let startPromise = null;

    function refreshPlatform(platform) {
      if (disposed) return;
      queryClient.invalidateQueries({ queryKey: ["operations", platform] });
    }

    function refreshBoth() {
      refreshPlatform("whatsapp");
      refreshPlatform("instagram");
    }

    const connection = createOperationsConnection({
      onWhatsAppChanged: () => refreshPlatform("whatsapp"),
      onInstagramChanged: () => refreshPlatform("instagram"),
      onAiSatisChanged: (key) => {
        const [platform, id] = String(key).split(":");
        if (disposed || !id || !["wa", "ig"].includes(platform)) return;
        const channel = platform === "wa" ? "whatsapp" : "instagram";
        queryClient.invalidateQueries({
          queryKey: ["operations", channel, "ai-satis", channel + ":" + id],
        });
      },
      onReconnected: refreshBoth,
      onStatusChanged: (status) => {
        if (!disposed) setRealtimeStatus(status);
      },
    });

    async function connect() {
      if (disposed) return;
      setRealtimeStatus("connecting");
      try {
        startPromise = connection.start();
        await startPromise;
        if (disposed) return;
        setRealtimeStatus("connected");
        refreshBoth();
      } catch (error) {
        if (disposed) return;
        console.error("SignalR bağlantı hatası:", error);
        setRealtimeStatus("disconnected");
        retryTimer = setTimeout(connect, 10000);
      } finally {
        startPromise = null;
      }
    }

    const startupTimer = setTimeout(connect, 0);
    function onVisibilityChange() {
      if (document.visibilityState === "visible") refreshBoth();
    }
    document.addEventListener("visibilitychange", onVisibilityChange);

    return () => {
      disposed = true;
      clearTimeout(startupTimer);
      clearTimeout(retryTimer);
      document.removeEventListener("visibilitychange", onVisibilityChange);
      const pendingStart = startPromise;
      (async () => {
        if (pendingStart) {
          try {
            await pendingStart;
          } catch {
            /* start may fail */
          }
        }
        await connection.stop();
      })().catch(console.error);
    };
  }, [queryClient]);

  const errors = [
    !hasRealtime &&
      "Canlı bağlantı yapılandırılmamış. Yeni mesajlar için listeyi yenileyin.",
    whatsappQuery.error && `WhatsApp: ${whatsappQuery.error.message}`,
    instagramQuery.error && `Instagram: ${instagramQuery.error.message}`,
    activeConversation && messagesQuery.error?.message,
  ].filter(Boolean);

  return (
    <div className="flex h-[calc(100dvh-100px)] min-h-[480px] flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      <PageBanner
        icon={BannerIcon}
        title="Operasyon Merkezi"
        eyebrow="Misafir iletişimi"
        scene="messages"
        compact
        embedded
      >
        {" "}
        <div className="hidden items-center gap-2 rounded-full bg-slate-50 px-3 py-2 text-xs text-slate-600 sm:flex">
          <span
            className={`h-2 w-2 rounded-full ${
              realtimeStatus === "connected"
                ? "bg-emerald-500"
                : realtimeStatus === "reconnecting"
                  ? "bg-amber-500"
                  : "bg-red-500"
            }`}
          />
          {realtimeStatus === "connected"
            ? "Canlı bağlantı"
            : realtimeStatus === "reconnecting"
              ? "Yeniden bağlanıyor..."
              : realtimeStatus === "connecting"
                ? "Bağlanıyor..."
                : "Bağlantı kesildi"}
        </div>
      </PageBanner>

      {errors.length > 0 && (
        <div
          role="alert"
          className="shrink-0 border-b border-red-100 bg-red-50 px-5 py-2 text-xs text-red-700"
        >
          {errors.join(" • ")}
        </div>
      )}

      <div className="flex min-h-0 flex-1">
        <div
          className={`w-full shrink-0 border-r border-slate-200 lg:w-[320px] xl:w-[350px] ${
            activeConversation ? "hidden lg:block" : "block"
          }`}
        >
          <ConversationList
            conversations={conversations}
            selectedId={activeConversation?.id}
            onSelect={setSelected}
            onRefresh={refreshConversations}
            filter={filter}
            onFilterChange={setFilter}
            loading={initialLoading}
            refreshing={refreshing}
            hasMore={!!hasMore}
            loadingMore={loadingMore}
            onLoadMore={loadMoreConversations}
          />
        </div>

        <section
          aria-label="Sohbet"
          className={`min-w-0 flex-1 ${
            activeConversation ? "block" : "hidden lg:block"
          }`}
        >
          <ChatWindow
            key={activeConversation?.id ?? "empty"}
            conversation={activeConversation}
            messages={messages}
            loading={!!activeConversation && messagesQuery.isPending}
            sending={sending}
            onSend={handleSend}
            onBack={() => setSelected(null)}
            hasMore={!!messagesQuery.hasNextPage}
            loadingMore={messagesQuery.isFetchingNextPage}
            onLoadMore={() => messagesQuery.fetchNextPage()}
          />
        </section>

        <div className="hidden w-[270px] shrink-0 border-l border-slate-200 2xl:block">
          <CustomerDetails conversation={activeConversation} />
        </div>
      </div>
    </div>
  );
}
