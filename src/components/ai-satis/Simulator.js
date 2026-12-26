"use client";
import { useEffect, useRef, useState } from "react";
import { FlaskConical, Send, RotateCcw, Loader2, ScanText } from "lucide-react";
import { simulate } from "@/app/services/aiSatis.service";
import {
  channels,
  panel,
  primary,
  secondary,
  Context,
  ErrorBox,
  field,
  Heading,
  num,
} from "./ui";

export default function Simulator({ ready }) {
  const [channel, setChannel] = useState("wa");
  const [history, setHistory] = useState([]);
  const [draft, setDraft] = useState("");
  const [error, setError] = useState(null);
  const [pending, setPending] = useState("");
  const box = useRef(null);
  const request = useRef(null);
  const last = history.at(-1)?.result;
  const done = last && !last.oturum;
  const total = history.reduce((n, item) => n + (item.result.token || 0), 0);
  useEffect(() => () => request.current?.abort(), []);
  useEffect(() => {
    box.current.scrollTop = box.current.scrollHeight;
  }, [history, pending, error]);

  function reset(id) {
    request.current?.abort();
    request.current = null;
    setChannel(id);
    setHistory([]);
    setDraft("");
    setError(null);
    setPending("");
  }
  async function submit(event) {
    event.preventDefault();
    const text = draft.trim();
    if (!text || request.current || done || !ready) return;
    const controller = new AbortController();
    request.current = controller;
    setPending(text);
    setError(null);
    setDraft("");
    try {
      const result = await simulate(
        { mesaj: text, kanal: channel, oturum: last?.oturum ?? null },
        controller.signal,
      );
      if (!controller.signal.aborted)
        setHistory((list) => [...list, { text, result }]);
    } catch (e) {
      if (!controller.signal.aborted) {
        setError(e);
        setDraft(text);
      }
    } finally {
      if (request.current === controller) {
        request.current = null;
        setPending("");
      }
    }
  }

  return (
    <div className="space-y-4">
      <p className="rounded-xl border border-blue-100 bg-blue-50 px-4 py-3 text-[13px] leading-5 text-blue-900">
        Deneme kaydedilmiş ayarlar ve gerçek portföy ile çalışır. Model
        kullanımı ücretli olabilir. Meta’ya mesaj gönderilmez, teklif linki veya
        rezervasyon kaydedilmez. Rezervasyon adımlarını burada her zaman
        deneyebilirsiniz.
      </p>
      {!ready && (
        <ErrorBox error="Deneme için Yapay Zekâ Ayarları bölümünde model ve API anahtarı tanımlayın." />
      )}
      <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_340px]">
        <section className={panel + " overflow-hidden"}>
          <div className="flex flex-wrap items-center justify-between gap-2 p-4">
            <div className="flex gap-1 rounded-xl bg-slate-100 p-1">
              {channels.map(({ name, id, Icon }) => (
                <button
                  key={id}
                  type="button"
                  aria-pressed={channel === id}
                  className={
                    "inline-flex min-h-9 items-center gap-2 rounded-lg px-3 text-xs font-semibold " +
                    (channel === id
                      ? "bg-white text-teal-800 shadow-sm"
                      : "text-slate-600")
                  }
                  onClick={() => {
                    if (
                      channel !== id &&
                      (!(history.length || pending || draft) ||
                        confirm(
                          "Kanal değişince deneme sıfırlanacak. Devam edilsin mi?",
                        ))
                    )
                      reset(id);
                  }}
                >
                  <Icon size={17} />
                  {name}
                </button>
              ))}
            </div>
            <button
              type="button"
              className={secondary}
              onClick={() => reset(channel)}
            >
              <RotateCcw size={15} /> Yeni deneme
            </button>
          </div>
          <div
            ref={box}
            role="log"
            aria-label="Deneme mesajları"
            className="h-[clamp(290px,43vh,530px)] space-y-4 overflow-y-auto border-y border-slate-100 bg-slate-50 p-4 sm:p-6"
          >
            {!history.length && !pending && (
              <div className="flex h-full flex-col items-center justify-center gap-2 text-center">
                <FlaskConical className="mb-2 text-teal-600" size={36} />
                <h2 className="font-bold">Müşteri gibi bir mesaj yazın</h2>
                <p className="max-w-xs text-sm leading-6 text-slate-500">
                  Tarih, kişi sayısı ve villa tercihiyle başlayın. Yalnız örnek
                  iletişim bilgileri kullanın.
                </p>
              </div>
            )}
            {[...history, ...(pending ? [{ text: pending }] : [])].map(
              ({ text, result }, i) => (
                <div
                  key={i}
                  className="space-y-3 whitespace-pre-wrap text-sm leading-6 [overflow-wrap:anywhere]"
                >
                  <p className="ml-auto w-fit max-w-[88%] rounded-2xl rounded-br-sm bg-[#204365] px-4 py-2.5 text-white">
                    {text}
                  </p>
                  <div className="w-fit max-w-[94%] rounded-2xl rounded-bl-sm bg-white px-4 py-3 shadow-sm">
                    <p className="mb-1 text-xs font-bold text-teal-700">
                      Satış asistanı
                    </p>
                    {result ? (
                      result.yanit
                    ) : (
                      <span className="flex items-center gap-2">
                        <Loader2 size={16} className="animate-spin" />
                        Yanıt hazırlanıyor…
                      </span>
                    )}
                    {result?.teklifOnizleme && (
                      <p className="mt-2 text-xs font-semibold text-teal-700">
                        Teklif linki önizlemesi
                      </p>
                    )}
                  </div>
                </div>
              ),
            )}
          </div>
          <form className="space-y-3 p-4" onSubmit={submit}>
            <ErrorBox error={error} />
            {done ? (
              <div className="flex flex-wrap items-center justify-between gap-3 text-sm font-semibold text-slate-700">
                {last.rezervasyonOnizleme
                  ? "Bekleyen talep adımı tamamlandı."
                  : "Personele devir · " + last.devir}
                <button
                  type="button"
                  className={primary}
                  onClick={() => reset(channel)}
                >
                  Tekrar dene
                </button>
              </div>
            ) : (
              <>
                <div className="flex flex-wrap gap-2">
                  {(last?.asama === "Onay"
                    ? ["ONAYLIYORUM", "Vazgeç"]
                    : last?.asama === "Iletisim"
                      ? [
                          channel === "wa"
                            ? "Ayşe Kaya bu numara"
                            : "Ayşe Kaya 05550000000",
                        ]
                      : last?.secenekler?.length
                        ? [
                            "İlk villanın özellikleri neler?",
                            "İlk villayı rezerve etmek istiyorum",
                            "Temsilci",
                          ]
                        : [
                            "Merhaba",
                            "13–18 Temmuz, 4 kişi, Kalkan, deniz manzaralı",
                            "Temsilci",
                          ]
                  ).map((text) => (
                    <button
                      type="button"
                      key={text}
                      disabled={!!pending}
                      className="rounded-xl border border-slate-200 px-3 py-2 text-left text-xs font-medium text-slate-600 hover:bg-slate-50"
                      onClick={() => setDraft(text)}
                    >
                      {text}
                    </button>
                  ))}
                </div>
                <div className="flex items-end gap-2">
                  <textarea
                    rows={2}
                    className={field + " resize-none"}
                    placeholder="Deneme mesajı yazın…"
                    aria-label="Deneme mesajı"
                    value={draft}
                    maxLength={1800}
                    onChange={(e) => setDraft(e.target.value)}
                    readOnly={!!pending}
                    onKeyDown={(e) => {
                      if (
                        e.key === "Enter" &&
                        !e.shiftKey &&
                        !e.nativeEvent.isComposing
                      ) {
                        e.preventDefault();
                        e.currentTarget.form.requestSubmit();
                      }
                    }}
                  />
                  <button
                    className={primary + " h-12"}
                    disabled={!ready || !draft.trim() || !!pending}
                    aria-label="Deneme mesajını gönder"
                  >
                    <Send size={18} />
                  </button>
                </div>
              </>
            )}
          </form>
        </section>
        <aside className={panel + " space-y-5 p-5"}>
          <Heading icon={ScanText} title="Görüşme özeti">
            Son yanıttaki arama ve seçim bilgileri
          </Heading>
          <Context data={last || {}} />
          <div className="flex justify-between border-t border-slate-100 pt-4 text-xs text-slate-500">
            <span>{history.length} yanıt</span>
            <span>{num(total)} token</span>
          </div>
        </aside>
      </div>
    </div>
  );
}
