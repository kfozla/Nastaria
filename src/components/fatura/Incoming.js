"use client";
import { useState, useRef } from "react";
import {
  checkSettings,
  write,
  explanation,
} from "@/app/services/fatura.service";
import {
  Dialog,
  Confirm,
  Rows,
  Files,
  Loading,
  Message,
  Totals,
  label,
  field,
  primary,
  danger,
  useInvoice,
} from "./ui";
import { supplier, answer, answers, date, money } from "./model";
export default function Incoming({ row, cfg, close, refresh }) {
  const path = "/gelen/" + row.id;
  const q = useInvoice(path, undefined, { gcTime: 0 });
  const [decision, setDecision] = useState("");
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState(null);
  const lock = useRef(false);
  const d = q.data;
  const valid =
    d &&
    d.id === row.id &&
    d.documentNumber === row.documentNumber &&
    d.payableAmount === row.payableAmount;
  const response = answer(d) ?? answer(row);
  const eligible =
    valid &&
    cfg.aktif &&
    cfg.anahtarVar &&
    cfg.yazmaAcik &&
    row.profileId === "TICARIFATURA" &&
    d.profileId === row.profileId &&
    response === "Waiting" &&
    answer(row) === "Waiting";
  async function submit() {
    if (lock.current || !eligible || !decision || result) return;
    lock.current = true;
    setBusy(true);
    try {
      await checkSettings(cfg, true);
      await write(path + "/yanit", {
        karar: decision,
        not: note.trim() || null,
        onay: cfg.ortam + "-" + decision,
      });
      setResult({ text: "Yanıt talebi NES tarafından alındı.", tone: "ok" });
    } catch (e) {
      setResult({
        text:
          explanation(e) +
          " Yeniden işlem yapmadan önce NES’te yanıt durumunu kontrol edin.",
        tone: "error",
      });
    } finally {
      setDecision("");
      setBusy(false);
      refresh();
      q.refetch();
    }
  }
  if (decision)
    return (
      <Confirm
        cfg={cfg}
        heading="Ticari fatura yanıtı"
        submit={decision === "KABUL" ? "Kabul et" : "Reddet"}
        busy={busy}
        onAccept={submit}
        onClose={() => setDecision("")}
      >
        <Rows
          values={[
            ["Gönderen", supplier(row.accountingSupplierParty)],
            ["Fatura", row.documentNumber],
            ["Tutar", money(row.payableAmount, row.documentCurrencyCode)],
            ["Karar", decision],
            ["Not", note || "—"],
          ]}
        />
      </Confirm>
    );
  return (
    <Dialog heading="Gelen e-Fatura" onClose={close} busy={busy}>
      <div className="space-y-4 p-5">
        {result && <Message tone={result.tone}>{result.text}</Message>}
        {q.isError || !d ? (
          <Loading query={q} />
        ) : !valid ? (
          <Message>Belge bilgileri eşleşmedi. Listeyi yenileyin.</Message>
        ) : (
          <>
            <Rows
              values={[
                ["Gönderen", supplier(row.accountingSupplierParty)],
                ["Belge no", d.documentNumber],
                ["Tarih", date(d.issueDate)],
                ["ETTN", d.id],
                ["Senaryo", d.profileId],
                ["Yanıt", answers[response] || response],
                ["Yanıt notu", d.outgoingAnswer?.answerNote],
              ]}
            />
            <Totals
              caption="Ödenecek"
              data={{
                toplam: d.payableAmount,
                matrah: d.taxExclusiveAmount,
                kdv: d.taxTotalAmount,
              }}
              currency={d.documentCurrencyCode}
            />
            <Files path={path} name={d.documentNumber || d.id} />
            {eligible && !result && (
              <>
                <label className={label}>
                  Yanıt notu (ret için zorunlu)
                  <textarea
                    className={field}
                    value={note}
                    maxLength={500}
                    onChange={(e) => setNote(e.target.value)}
                  />
                </label>
                <div className="flex gap-2">
                  <button
                    className={primary}
                    onClick={() => setDecision("KABUL")}
                  >
                    Kabul et
                  </button>
                  <button
                    className={danger}
                    disabled={!note.trim()}
                    onClick={() => setDecision("RED")}
                  >
                    Reddet
                  </button>
                </div>
              </>
            )}
          </>
        )}
      </div>
    </Dialog>
  );
}
