"use client";
import { useState, useRef } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { Eye, PencilLine, Mail, RefreshCw, Send, History } from "lucide-react";
import DOMPurify from "dompurify";
import {
  checkSettings,
  write,
  explanation,
} from "@/app/services/fatura.service";
import {
  card,
  title,
  Message,
  Loading,
  useInvoice,
  Rows,
  Totals,
  Status,
  primary,
  secondary,
  danger,
  Files,
  Dialog,
  Confirm,
} from "./ui";
import {
  date,
  money,
  editable,
  pending,
  delivered,
  docType,
  stages,
  answers,
  today,
  envName,
} from "./model";
import Editor from "./Editor";

function previewDocument(encoded) {
  if (!encoded) throw new Error("Önizleme boş.");
  const html = new TextDecoder().decode(
    Uint8Array.from(atob(encoded), (c) => c.charCodeAt(0)),
  );
  // NES çıktısı yalnızca betiksiz, dış kaynaklara kapalı bir çerçevede görüntülenir.
  const safe = DOMPurify.sanitize(html, {
    WHOLE_DOCUMENT: true,
    FORBID_TAGS: ["form", "base", "link", "meta", "iframe", "object", "embed"],
    FORBID_ATTR: ["href", "action", "target", "srcset"],
  });
  const policy =
    '<meta http-equiv="Content-Security-Policy" content="default-src &#39;none&#39;; img-src data:; style-src &#39;unsafe-inline&#39;; base-uri &#39;none&#39;; form-action &#39;none&#39;">';
  return policy + safe;
}

const actions = {
  gonder: ["Fatura gönderimini onayla", "Faturayı gönder", "GONDER"],
  vazgec: ["Taslağı kapat", "Taslağı kapat", ""],
  iptal: ["e-Arşiv iptal talebi", "İptal talebi gönder", "IPTAL"],
  eposta: ["Alıcıya e-posta gönder", "E-posta gönder", "EPOSTA"],
};
const messages = {
  gonder: "NES gönderim sonucunu kaydetti. İletimi durum alanından takip edin.",
  durum: "NES durumu güncellendi.",
  vazgec: "Taslak kapatıldı.",
  iptal: "İptal talebi alındı. Sonuç için durumu kontrol edin.",
  eposta: "NES e-posta talebini aldı.",
};
const events = {
  Olusturuldu: "Taslak oluşturuldu",
  Duzenlendi: "Taslak güncellendi",
  Onizleme: "Önizleme alındı",
  GonderimBasladi: "Gönderim başladı",
  NesAldi: "NES belgeyi aldı",
  Sorgulandi: "Durum sorgulandı",
  TaslakKapatildi: "Taslak kapatıldı",
  EpostaTalebi: "E-posta talebi",
  EpostaNesAldi: "E-posta talebi alındı",
  IptalTalebi: "İptal istendi",
};
function stamp(s) {
  if (!s) return "—";
  return new Date(/[zZ]|[+-]\d\d:\d\d$/.test(s) ? s : s + "Z").toLocaleString(
    "tr-TR",
    { dateStyle: "short", timeStyle: "short", timeZone: "Europe/Istanbul" },
  );
}
export default function Detail({ cfg, id }) {
  const [edit, setEdit] = useState(false);
  const [busy, setBusy] = useState("");
  const [confirm, setConfirm] = useState(null);
  const [preview, setPreview] = useState(null);
  const [ready, setReady] = useState(false);
  const [result, setResult] = useState(null);
  const lock = useRef(false);
  const qc = useQueryClient();
  const path = "/" + id;
  const q = useInvoice(path, undefined, {
    gcTime: 0,
    refetchInterval: (query) =>
      !edit && !busy && !confirm && pending(query.state.data?.fatura.asama)
        ? 30000
        : false,
  });
  const f = q.data?.fatura,
    v = q.data?.anlik;
  if (q.isError || !q.data) return <Loading query={q} />;
  if (!f || !v || f.ortam !== cfg.ortam || f.id !== id)
    return <Message>Fatura ve ortam doğrulanamadı.</Message>;
  if (edit)
    return (
      <Editor
        cfg={cfg}
        rid={f.rezervasyonId}
        detail={q.data}
        cancel={() => setEdit(false)}
      />
    );
  const buyer = v.istek.alici;
  const draft = editable(f.asama);
  const closed = f.asama === "Vazgecildi";
  const connected = cfg.aktif && cfg.anahtarVar;
  const canSend = connected && cfg.yazmaAcik;
  const needsEdit =
    draft &&
    (q.data.rezervasyonKontrol ||
      f.tarih !== today() ||
      v.seri !== (f.belge === "e-Arsiv" ? cfg.arsivSerisi : cfg.faturaSerisi) ||
      f.kdvOrani !== cfg.kdv);
  const disabled = !!busy || q.isFetching;
  function ask(action) {
    setConfirm({
      action,
      version: action === "gonder" ? preview.surum : f.surum,
    });
  }
  async function perform(action) {
    if (lock.current) return;
    lock.current = true;
    setBusy(action);
    setResult(null);
    try {
      const code = actions[action]?.[2];
      if (action !== "vazgec") await checkSettings(cfg, !!code);
      if (confirm && action !== "gonder" && confirm.version !== f.surum)
        throw new Error("Belge değişti. Güncel bilgileri inceleyin.");
      let payload;
      if (action === "onizle" || action === "vazgec")
        payload = { surum: f.surum };
      if (code) {
        const snap = action === "gonder" ? preview : f;
        if (
          (action === "gonder" &&
            (snap.surum !== f.surum || f.asama !== "Onizlendi")) ||
          snap.ortam !== cfg.ortam ||
          snap.ettn !== f.ettn ||
          snap.toplam !== f.toplam
        )
          throw new Error("Önizleme değişti. Kaydı yeniden açın.");
        payload = {
          surum: snap.surum,
          ettn: snap.ettn,
          toplam: snap.toplam,
          onay: cfg.ortam + "-" + code,
        };
      }
      const res = await write(path + "/" + action, payload);
      if (action === "onizle") {
        if (
          res?.ortam !== cfg.ortam ||
          res.ettn !== f.ettn ||
          res.toplam !== f.toplam ||
          res.surum !== f.surum + 1
        )
          throw new Error("Önizleme taslakla eşleşmedi.");
        setReady(false);
        setPreview({ ...res, html: previewDocument(res.htmlBase64) });
      } else {
        setPreview(null);
        setResult({ tone: "ok", text: messages[action] });
      }
    } catch (e) {
      setPreview(null);
      setResult({ tone: "error", text: explanation(e) });
    } finally {
      setConfirm(null);
      await qc.invalidateQueries({ queryKey: ["fatura"], refetchType: "none" });
      await q.refetch();
      setBusy("");
      lock.current = false;
    }
  }
  const previewValid =
    preview &&
    preview.surum === f.surum &&
    f.asama === "Onizlendi" &&
    preview.ettn === f.ettn &&
    preview.toplam === f.toplam;
  return (
    <div className="space-y-4">
      {result && <Message tone={result.tone}>{result.text}</Message>}
      {q.data.yediGunUyarisi && (
        <Message tone="warn">
          Hizmet tarihinin üzerinden yedi günden fazla geçti. Gönderimden önce
          tarihi ve belge düzenini kontrol edin.
        </Message>
      )}
      {needsEdit && (
        <Message tone="warn">
          Rezervasyon, tarih veya ayarlar değişti. Taslağı düzenleyip yeniden
          kaydedin.
        </Message>
      )}
      {f.hataKodu && <Message>Son hata · {f.hataKodu}</Message>}
      {["SonucBelirsiz", "NesKontrol"].includes(f.asama) && (
        <Message tone="warn">
          Belgeyi yeniden göndermeyin. Durumu sorgulayın ve NES portalında ETTN
          ile kontrol edin.
        </Message>
      )}
      <section
        className={
          card + " flex flex-wrap items-center justify-between gap-4 p-5"
        }
      >
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-3">
            <h2 className="text-lg font-bold">{f.numara || "Kayıt #" + id}</h2>
            <Status stage={f.asama} />
          </div>
          <div className="text-sm text-slate-500">
            {docType(f.belge)} · {date(f.tarih)} · Sürüm {f.surum}
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          {draft ? (
            <>
              <button
                className={danger}
                disabled={disabled}
                onClick={() => ask("vazgec")}
              >
                Taslağı kapat
              </button>
              <button
                className={secondary}
                disabled={disabled || !connected}
                onClick={() => {
                  setResult(null);
                  setEdit(true);
                }}
              >
                <PencilLine size={16} />
                Düzenle
              </button>
              <button
                className={primary}
                disabled={disabled || needsEdit || !connected}
                onClick={() => perform("onizle")}
              >
                <Eye size={16} />
                {busy === "onizle" ? "Hazırlanıyor…" : "Önizle"}
              </button>
            </>
          ) : (
            !closed && (
              <>
                {canSend && delivered(f.asama) && buyer.eposta && (
                  <button
                    className={secondary}
                    disabled={disabled}
                    onClick={() => ask("eposta")}
                  >
                    <Mail size={16} />
                    E-posta gönder
                  </button>
                )}
                {canSend &&
                  f.belge === "e-Arsiv" &&
                  ["Imzalandi", "Raporlandi"].includes(f.asama) && (
                    <button
                      className={danger}
                      disabled={disabled}
                      onClick={() => ask("iptal")}
                    >
                      İptal talebi
                    </button>
                  )}
                {f.asama !== "IptalEdildi" && (
                  <button
                    className={primary}
                    disabled={disabled || !connected}
                    onClick={() => perform("durum")}
                  >
                    <RefreshCw
                      size={16}
                      className={busy === "durum" ? "animate-spin" : ""}
                    />
                    Durumu sorgula
                  </button>
                )}
              </>
            )
          )}
        </div>
      </section>
      <div className="grid items-start gap-4 xl:grid-cols-[minmax(0,1fr)_380px]">
        <section className={card + " space-y-3 p-5"}>
          <h3 className={title}>Belge bilgileri</h3>
          <Rows
            values={[
              ["Alıcı", f.aliciAdi],
              ["VKN / TCKN", buyer.kimlik],
              ["Vergi dairesi", buyer.vergiDairesi],
              ["Adres", [buyer.adres, buyer.ilce, buyer.il].join(", ")],
              ["E-posta", buyer.eposta],
              ["Hizmet", v.hizmet],
              ["Hizmet tarihi", date(v.istek.hizmetTarihi)],
              [
                "Rezervasyon",
                f.rezervasyonId ? "#" + f.rezervasyonId : "Bağımsız",
              ],
              ["Senaryo", v.profil],
              ["Seri", v.seri],
              ["Posta kutusu", v.kutu],
              ["ETTN", f.ettn],
              ["Not", v.istek.not],
            ]}
          />
          {v.istek.internet && (
            <Rows
              values={[
                ["Satış sitesi", v.istek.internet.site],
                ["Ödeme şekli", v.istek.internet.odemeSekli],
                ["Ödeme tarihi", date(v.istek.internet.odemeTarihi)],
                ["Aracı", v.istek.internet.araci],
              ]}
            />
          )}
        </section>
        <div className="min-w-0 space-y-4">
          <section className={card + " space-y-3 p-5"}>
            <h3 className={title}>Fatura tutarı</h3>
            <Totals data={f} rate={f.kdvOrani} />
            {!draft && !closed && (
              <>
                <Rows
                  values={[
                    ["NES durumu", f.nesDurumu],
                    f.belge === "e-Arsiv"
                      ? ["Rapor", f.raporDurumu]
                      : ["Yanıt", answers[f.yanit] || f.yanit],
                    ["Sonraki kontrol", stamp(f.sorguUtc)],
                  ]}
                />
                {connected && <Files path={path} name={f.numara || f.ettn} />}
              </>
            )}
          </section>
          <section className={card + " p-5"}>
            <h3 className={title + " mb-3 flex items-center gap-2"}>
              <History size={17} />
              İşlem geçmişi
            </h3>
            <ol className="max-h-80 divide-y divide-slate-100 overflow-auto">
              {q.data.gecmis?.map((row) => (
                <li key={row.id} className="py-2 text-sm">
                  <div className="font-semibold">
                    {events[row.islem] || row.islem}
                  </div>
                  <div className="mt-1 text-xs text-slate-500">
                    {stamp(row.tarihUtc)} · {stages[row.asama] || row.asama}
                  </div>
                </li>
              ))}
            </ol>
          </section>
        </div>
      </div>
      {preview && !confirm && (
        <Dialog
          wide
          heading={envName(cfg) + " · " + docType(f.belge) + " önizleme"}
          busy={!!busy}
          onClose={() => setPreview(null)}
        >
          <iframe
            sandbox=""
            title="NES fatura önizlemesi"
            referrerPolicy="no-referrer"
            srcDoc={preview.html}
            onLoad={() => setReady(true)}
            className="block h-[60dvh] w-full bg-white"
          />
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 p-4 text-sm">
            <strong>
              {f.aliciAdi} · {money(preview.toplam)}
            </strong>
            {canSend ? (
              <button
                className={primary}
                disabled={disabled || !ready || !previewValid || needsEdit}
                onClick={() => ask("gonder")}
              >
                <Send size={16} />
                Gönderimi incele
              </button>
            ) : (
              <span>Gönderim kapalı</span>
            )}
          </div>
        </Dialog>
      )}
      {confirm && (
        <Confirm
          cfg={cfg}
          heading={actions[confirm.action][0]}
          submit={actions[confirm.action][1]}
          local={confirm.action === "vazgec"}
          busy={!!busy}
          onClose={() => setConfirm(null)}
          onAccept={() => perform(confirm.action)}
        >
          <Rows
            values={[
              ["Alıcı", f.aliciAdi],
              ["Belge", f.numara || docType(f.belge)],
              ["Toplam", money(f.toplam)],
              ["ETTN", f.ettn],
            ]}
          />
          <Message tone="warn">
            {
              {
                gonder:
                  "Önizlediğiniz belge NES’e gönderilecek. Gönderimden sonra düzenleme kapanır.",
                vazgec:
                  "Taslak kapanacak. Varsa bağlı rezervasyon için yeni taslak oluşturulabilecek.",
                iptal: "İptal sonucu ayrıca NES üzerinden kontrol edilmelidir.",
                eposta: "Belge şu adrese iletilecek → " + buyer.eposta,
              }[confirm.action]
            }
          </Message>
        </Confirm>
      )}
    </div>
  );
}
