"use client";
import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  ArrowLeft,
  ArrowRight,
  RefreshCw,
  Wallet,
  Activity,
  Layers3,
  Settings2,
  Plus,
  Save,
  Coins,
  X,
  Bot,
  Sparkles,
  ChartColumn,
  CalendarDays,
} from "lucide-react";
import api from "@/app/lib/apiClient";
import { Notice } from "@/components/common/Controls";
import {
  Busy,
  ErrorBox,
  panel,
  primary,
  secondary,
  field,
  Heading,
  num,
  stamp,
  Switch,
} from "./ui";

const base = "/yapay-zeka/kullanim";
const card = panel + " space-y-4 p-5";
const hint = "text-xs leading-5 text-slate-500";
const warning =
  "rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm leading-6 text-amber-950";
const usd = new Intl.NumberFormat("tr-TR", {
  style: "currency",
  currency: "USD",
  minimumFractionDigits: 2,
  maximumFractionDigits: 6,
});
const money = (v) => (v > 0 && v < 0.000001 ? "< $0,000001" : usd.format(v));
const label = {
  WebSeo: "Site SEO",
  VillaSeo: "Villa SEO",
  VillaBilgi: "Villa bilgileri",
  VillaFiyat: "Villa fiyatları",
  VillaTakvim: "Villa takvimi",
  Deneme: "Deneme sohbeti",
  WhatsApp: "WhatsApp",
  Instagram: "Instagram",
};
const villa = (r) => r.kaynak.startsWith("Villa") || r.kaynak === "WebSeo";
const sum = (a, k) => a.reduce((n, x) => n + x[k], 0);
const tokens = (a) => sum(a, "giris") + sum(a, "cikis");
const monthName = (v) =>
  new Date(v + "-01T12:00:00Z").toLocaleDateString("tr-TR", {
    month: "long",
    year: "numeric",
    timeZone: "Europe/Istanbul",
  });
function move(v, n) {
  const d = new Date(v + "-01T12:00:00Z");
  d.setUTCMonth(d.getUTCMonth() + n);
  return d.toISOString().slice(0, 7);
}
function problem(e) {
  const msg = e?.response?.data?.message;
  if (msg) return msg;
  if (e?.response?.status === 400)
    return "Ayı ve fiyat alanlarını kontrol edin.";
  return "Kullanım servisine ulaşılamadı. Tekrar deneyin.";
}
function Stat({ icon: Icon, title, value, sub }) {
  return (
    <section className={panel + " p-4"}>
      <div className="flex items-center gap-2 text-sm font-medium text-slate-600">
        <Icon size={17} className="text-teal-700" />
        {title}
      </div>
      <div className="mt-2 break-words text-2xl font-bold tabular-nums text-slate-900">
        {value}
      </div>
      <p className={hint}>{sub}</p>
    </section>
  );
}
function Chart({ data }) {
  const [kind, setKind] = useState("tutar");
  const [chosen, choose] = useState(null);
  const days = Array.from({ length: data.gunSayisi }, (_, i) => {
    const rows = data.satirlar.filter((r) => r.gun === i + 1);
    const get = (a) => (kind === "tutar" ? sum(a, "tutar") : tokens(a));
    return {
      day: i + 1,
      a: get(rows.filter(villa)),
      b: get(rows.filter((r) => !villa(r))),
      rows,
    };
  });
  const max = Math.max(...days.map((d) => d.a + d.b));
  const focus =
    days[(chosen ?? (data.ay === data.buAy ? data.bugun : days.length)) - 1] ||
    days[0];
  const format = (v) => (kind === "tutar" ? money(v) : num(v));
  return (
    <section className={card}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Heading icon={ChartColumn} title="Günlük kullanım">
          Türkiye saati · {monthName(data.ay)}
        </Heading>
        <div className="flex rounded-xl bg-slate-100 p-1">
          {[
            ["tutar", "Maliyet"],
            ["token", "Token"],
          ].map(([k, v]) => (
            <button
              key={k}
              type="button"
              aria-pressed={kind === k}
              className={
                "rounded-lg px-3 py-1.5 text-xs font-semibold " +
                (kind === k
                  ? "bg-white text-blue-700 shadow-sm"
                  : "text-slate-600")
              }
              onClick={() => setKind(k)}
            >
              {v}
            </button>
          ))}
        </div>
      </div>
      {max > 0 ? (
        <>
          <div className="flex h-44 items-end gap-px border-b border-slate-200 bg-[linear-gradient(to_top,#f1f5f9_1px,transparent_1px)] bg-[size:100%_25%] sm:gap-1">
            {days.map((d) => (
              <button
                key={d.day}
                type="button"
                aria-label={
                  d.day +
                  ". gün, villa " +
                  format(d.a) +
                  ", satış " +
                  format(d.b)
                }
                aria-pressed={focus.day === d.day}
                onMouseEnter={() => choose(d.day)}
                onFocus={() => choose(d.day)}
                onClick={() => choose(d.day)}
                className={
                  "flex h-full min-w-0 flex-1 flex-col justify-end overflow-hidden rounded-t-sm " +
                  (focus.day === d.day
                    ? "bg-slate-200/70"
                    : "hover:bg-slate-50")
                }
              >
                <span
                  className="w-full rounded-t-sm bg-teal-500"
                  style={{ height: (100 * d.a) / max + "%" }}
                />
                <span
                  className="w-full bg-blue-600"
                  style={{ height: (100 * d.b) / max + "%" }}
                />
              </button>
            ))}
          </div>
          <div className="-mt-3 flex gap-px text-[10px] text-slate-500 sm:gap-1">
            {days.map((d) => (
              <span key={d.day} className="min-w-0 flex-1 text-center">
                {d.day === 1 || d.day % 5 === 0 ? d.day : ""}
              </span>
            ))}
          </div>
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-slate-600">
            <strong>
              {focus.day} {monthName(data.ay)}
            </strong>
            <span className="flex items-center gap-2">
              <i className="size-2 rounded-full bg-teal-500" />
              Villa ve SEO {format(focus.a)}
            </span>
            <span className="flex items-center gap-2">
              <i className="size-2 rounded-full bg-blue-600" />
              Satış {format(focus.b)}
            </span>
          </div>
        </>
      ) : (
        <div className="grid min-h-44 place-items-center rounded-xl bg-slate-50 p-5 text-center text-sm leading-6 text-slate-500">
          {data.satirlar.length
            ? "Bu görünümde ölçülen değer yok."
            : "Bu ay henüz OpenAI çağrısı kaydedilmedi. İlk kullanımdan sonra günlük dağılım burada görünecek."}
        </div>
      )}
    </section>
  );
}
function Budget({ data, onEdit }) {
  const b = data.butce;
  const paid = data.toplam.tutar,
    held = data.toplam.ayrilan;
  const left = Math.max(0, b.limitUsd - paid - held);
  const percent = b.limitUsd ? Math.min(100, (paid / b.limitUsd) * 100) : 0;
  const locked =
    b.durdur &&
    (left === 0 || data.satirlar.some((r) => r.durum === "Fiyatsiz"));
  return (
    <section className={card + " flex flex-col"}>
      <Heading icon={Wallet} title="Aylık bütçe">
        {b.durdur
          ? "Otomatik durdurma açık"
          : b.limitUsd
            ? "Yalnızca takip"
            : "Sınır belirlenmedi"}
      </Heading>
      <div>
        <p className="text-2xl font-bold text-slate-900">
          {b.limitUsd ? money(b.limitUsd) : "Sınırsız"}
        </p>
        <div className="my-3 flex h-2.5 overflow-hidden rounded-full bg-slate-100">
          <span
            className={percent >= 90 ? "bg-amber-500" : "bg-teal-500"}
            style={{ width: percent + "%" }}
          />
          <span
            className="bg-slate-400"
            style={{
              width:
                (b.limitUsd
                  ? Math.min(100 - percent, (100 * held) / b.limitUsd)
                  : 0) + "%",
            }}
          />
        </div>
        <dl className="space-y-2 text-sm">
          {[
            ["Tahmini harcama", money(paid)],
            ["Ayrılan pay", money(held)],
            ["Kalan", b.limitUsd ? money(left) : "—"],
          ].map(([k, v]) => (
            <div className="flex flex-wrap justify-between gap-1" key={k}>
              <dt className="text-slate-500">{k}</dt>
              <dd className="font-semibold tabular-nums">{v}</dd>
            </div>
          ))}
        </dl>
      </div>
      <p className={locked ? warning : hint}>
        {locked
          ? "Yeni ücretli istekler durduruldu. Bütçeyi ve eksik fiyatları kontrol edin."
          : "Devam eden ve sonucu belirsiz istekler için ayrılan pay harcama toplamına eklenmez."}
      </p>
      <button
        type="button"
        className={secondary + " mt-auto w-full"}
        onClick={onEdit}
      >
        <Settings2 size={16} />
        Bütçe ve fiyatlar
      </button>
    </section>
  );
}
function PriceEditor({ data, onClose, onSaved }) {
  const b = data.butce;
  const [limit, setLimit] = useState(String(b.limitUsd));
  const [stop, setStop] = useState(b.durdur);
  const [rows, setRows] = useState(b.tarifeler);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [model, setModel] = useState(data.eksik[0] || "");
  function add() {
    const m = model.trim();
    if (!m || rows.some((r) => r.model.toLowerCase() === m.toLowerCase()))
      return setError("Yeni bir model kimliği girin.");
    setRows([...rows, { model: m, giris: "", onbellek: "", cikis: "" }]);
    setModel("");
    setError("");
  }
  async function submit(e) {
    e.preventDefault();
    if (busy) return;
    if (stop && Number(limit) <= 0)
      return setError("Otomatik durdurma için sıfırdan büyük bir bütçe girin.");
    if (model.trim() && model.trim() !== data.eksik[0])
      return setError(
        "Yeni modeli listeye ekleyin veya model alanını temizleyin.",
      );
    const tarifeler = rows.map((r) => ({
      model: r.model,
      giris: Number(r.giris),
      onbellek: Number(r.onbellek),
      cikis: Number(r.cikis),
    }));
    if (tarifeler.some((r) => r.onbellek > r.giris))
      return setError("Önbellek fiyatı giriş fiyatından yüksek olamaz.");
    if (
      b.durdur &&
      !stop &&
      !window.confirm(
        "Otomatik durdurma kapatılırsa bütçe aşıldığında istekler devam eder. Devam edilsin mi?",
      )
    )
      return;
    setError("");
    setBusy(true);
    try {
      const res = await api.put(
        base + "/butce",
        { surum: b.surum, limitUsd: Number(limit), durdur: stop, tarifeler },
        { timeout: 30000 },
      );
      if (res.data?.surum !== b.surum + 1) throw new Error();
      await onSaved(res.data.fiyatlanan);
    } catch (e) {
      setError(problem(e));
    } finally {
      setBusy(false);
    }
  }
  return (
    <form onSubmit={submit} className={card}>
      <fieldset disabled={busy} className="min-w-0 space-y-4">
        <div className="flex items-start justify-between gap-3">
          <Heading icon={Settings2} title="Bütçe ve model fiyatları">
            İki asistanın ve deneme sohbetlerinin aylık ortak sınırı
          </Heading>
          <button
            type="button"
            aria-label="Düzenlemeyi kapat"
            onClick={onClose}
          >
            <X size={20} />
          </button>
        </div>
        <div className="grid items-center gap-4 md:grid-cols-[220px_1fr]">
          <label className="grid gap-1 text-sm font-semibold">
            Aylık bütçe (USD)
            <input
              className={field}
              type="number"
              required
              step="0.01"
              min="0"
              max="1000000"
              value={limit}
              onChange={(e) => setLimit(e.target.value)}
            />
          </label>
          <Switch
            title="Bütçe dolunca otomatik durdur"
            checked={stop}
            onChange={setStop}
          >
            Kalan tutar isteğin tahmini üst maliyetini karşılamıyorsa OpenAI
            çağrısı başlamaz. Sadece takip etmek için kapatın.
          </Switch>
        </div>
        <p className={hint}>
          0 USD sınırı kaldırır. Ay başında kullanım sayacı Türkiye saatine göre
          yenilenir. Bütçe, bu backend üzerinden yapılan çağrıları kapsar.
          Geçerli birim fiyatlar ve tahmini token sayısı kullanıldığından
          sağlayıcı faturası farklı olabilir.
        </p>
        <div className="space-y-3 border-t border-slate-100 pt-4">
          <h3 className="text-sm font-bold">
            1 milyon metin tokenı başına USD
          </h3>
          <p className={hint}>
            Standart fiyatları kendi hesabınıza göre düzenleyin. Değişiklikler
            yeni çağrılara ve bu ay henüz fiyatı olmayan kayıtlara uygulanır.
            Daha önce hesaplanan tutarlar korunur.
          </p>
          {rows.map((r, i) => (
            <div
              key={r.model}
              className="grid grid-cols-3 items-end gap-2 rounded-xl bg-slate-50 p-3 md:grid-cols-[minmax(150px,2fr)_1fr_1fr_1fr]"
            >
              <div className="col-span-3 flex flex-wrap items-center gap-2 self-center break-all text-sm font-semibold md:col-span-1">
                {r.model}
                {data.modeller.includes(r.model) && (
                  <span className="rounded-md bg-teal-100 px-1.5 py-1 text-[10px] text-teal-800">
                    Seçili
                  </span>
                )}
                {i >= b.tarifeler.length && (
                  <button
                    type="button"
                    aria-label="Yeni satırı sil"
                    onClick={() => setRows(rows.filter((x) => x !== r))}
                  >
                    <X size={16} />
                  </button>
                )}
              </div>
              {[
                ["giris", "Giriş"],
                ["onbellek", "Önbellek"],
                ["cikis", "Çıkış"],
              ].map(([k, t]) => (
                <label
                  key={k}
                  className="grid min-w-0 gap-1 text-xs text-slate-600"
                >
                  {t}
                  <input
                    aria-label={r.model + " " + t}
                    required
                    className={field + " min-w-0 px-2"}
                    type="number"
                    min={k === "onbellek" ? 0 : 0.0001}
                    max="1000"
                    step="0.0001"
                    value={r[k]}
                    onChange={(e) =>
                      setRows(
                        rows.map((x) =>
                          x === r ? { ...x, [k]: e.target.value } : x,
                        ),
                      )
                    }
                  />
                </label>
              ))}
            </div>
          ))}
          <div className="flex flex-wrap gap-2">
            <input
              aria-label="Yeni model kimliği"
              maxLength={128}
              className={field + " min-w-0 flex-1"}
              value={model}
              onChange={(e) => setModel(e.target.value)}
              placeholder="Yeni model kimliği"
            />
            <button
              type="button"
              disabled={!model.trim() || rows.length >= 64}
              className={secondary}
              onClick={add}
            >
              <Plus size={15} />
              Model ekle
            </button>
          </div>
        </div>
        <ErrorBox error={error} />
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className={hint}>
            Son güncelleme · {stamp(b.degisimUtc)}
            {b.degistiren ? " · Yönetici " + b.degistiren : ""}
          </p>
          <button className={primary} type="submit">
            <Save size={16} />
            {busy ? "Kaydediliyor…" : "Bütçeyi kaydet"}
          </button>
        </div>
      </fieldset>
    </form>
  );
}
function Breakdown({ rows }) {
  const [mode, setMode] = useState("kaynak");
  const groups = [...new Set(rows.map((r) => r[mode]))].sort().map((k) => ({
    name: mode === "kaynak" ? label[k] || k : k,
    list: rows.filter((r) => r[mode] === k),
  }));
  return (
    <section className={card}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Heading icon={Layers3} title="Kullanım ayrıntıları">
          Önbellekli tokenlar giriş toplamına dahildir.
        </Heading>
        <select
          className={secondary}
          value={mode}
          aria-label="Dağılım"
          onChange={(e) => setMode(e.target.value)}
        >
          <option value="kaynak">İşleme göre</option>
          <option value="model">Modele göre</option>
        </select>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[660px] text-right text-sm tabular-nums">
          <thead className="text-xs text-slate-500">
            <tr>
              {[
                mode === "kaynak" ? "İşlem" : "Model",
                "Çağrı",
                "Giriş",
                "Önbellekli",
                "Çıkış",
                "Toplam token",
                "Tahmini USD",
              ].map((k) => (
                <th key={k} className="px-2 pb-3 first:text-left">
                  {k}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {[...groups, { name: "Toplam", list: rows }].map(
              ({ name, list }, i) => (
                <tr
                  key={i}
                  className="border-t border-slate-100 last:bg-slate-50 last:font-bold"
                >
                  <td className="max-w-56 break-words px-2 py-3 text-left">
                    {name}
                  </td>
                  <td>{num(sum(list, "adet"))}</td>
                  <td>{num(sum(list, "giris"))}</td>
                  <td>{num(sum(list, "onbellek"))}</td>
                  <td>{num(sum(list, "cikis"))}</td>
                  <td>{num(tokens(list))}</td>
                  <td className="px-2">{money(sum(list, "tutar"))}</td>
                </tr>
              ),
            )}
          </tbody>
        </table>
      </div>
      <p className={hint}>
        Bu ekran yeni sürümden itibaren yapılan OpenAI çağrılarını sayar. Tek
        konuşma veya analiz birden çok çağrı içerebilir. Eski görev raporları,
        kurallı yanıtlar ve bağlantı testleri toplama eklenmez.
      </p>
    </section>
  );
}
export default function AiCosts({ userId }) {
  const client = useQueryClient();
  const [month, setMonth] = useState("");
  const [editing, setEditing] = useState(false);
  const [notice, setNotice] = useState("");
  const q = useQuery({
    queryKey: ["ai-maliyet", userId, month],
    queryFn: async ({ signal }) =>
      (await api.get(base, { signal, params: month ? { ay: month } : {} }))
        .data,
    staleTime: 0,
    refetchInterval: editing ? false : 60000,
    refetchOnReconnect: false,
    retry: false,
  });
  const d = q.data;
  if (q.isPending) return <Busy />;
  if (q.isError && !d)
    return <ErrorBox error={problem(q.error)} retry={() => q.refetch()} />;
  const current = d.ay === d.buAy;
  const rows = d.satirlar;
  const today = rows.filter((r) => r.gun === d.bugun);
  const count = (k) =>
    sum(
      rows.filter((r) => r.durum === k),
      "adet",
    );
  function go(m) {
    setMonth(m);
    setNotice("");
  }
  async function saved(n) {
    setEditing(false);
    setNotice(
      "Bütçe ve fiyatlar kaydedildi." +
        (n ? " Bu ay " + n + " kayıt fiyatlandırıldı." : ""),
    );
    await client.invalidateQueries({ queryKey: ["ai-maliyet", userId] });
  }
  return (
    <div className="min-w-0 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1">
          <button
            type="button"
            className={secondary + " px-3"}
            aria-label="Önceki ay"
            disabled={editing || d.ay === "2000-01"}
            onClick={() => go(move(d.ay, -1))}
          >
            <ArrowLeft size={16} />
          </button>
          <strong className="min-w-28 text-center text-sm">
            {monthName(d.ay)}
          </strong>
          <button
            type="button"
            className={secondary + " px-3"}
            aria-label="Sonraki ay"
            disabled={editing || current}
            onClick={() => go(move(d.ay, 1))}
          >
            <ArrowRight size={16} />
          </button>
          {!current && (
            <button type="button" className={secondary} onClick={() => go("")}>
              Bu ay
            </button>
          )}
        </div>
        <button
          type="button"
          disabled={q.isFetching || editing}
          className={secondary}
          onClick={() => q.refetch()}
        >
          <RefreshCw className={q.isFetching ? "animate-spin" : ""} size={15} />
          Yenile
        </button>
      </div>
      <Notice message={notice} onClose={() => setNotice("")} />
      {q.error && <ErrorBox error={problem(q.error)} />}
      {current && editing && (
        <PriceEditor
          data={d}
          onClose={() => setEditing(false)}
          onSaved={saved}
        />
      )}
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
        <Stat
          icon={current ? CalendarDays : Activity}
          title={current ? "Bugün" : "API çağrıları"}
          value={current ? money(sum(today, "tutar")) : num(d.toplam.adet)}
          sub={current ? num(tokens(today)) + " token" : "Seçili ay"}
        />
        <Stat
          icon={Coins}
          title="Aylık tahmini maliyet"
          value={money(d.toplam.tutar)}
          sub={num(tokens(rows)) + " token · " + num(d.toplam.adet) + " çağrı"}
        />
        {[
          [
            (r) => villa(r) && !["VillaSeo", "WebSeo"].includes(r.kaynak),
            "Villa Ekleme Asistanı",
            Sparkles,
          ],
          [
            (r) => ["VillaSeo", "WebSeo"].includes(r.kaynak),
            "Villa ve site SEO",
            Sparkles,
          ],
          [(r) => !villa(r), "AI Satış Asistanı", Bot],
        ].map(([matches, name, Icon]) => {
          const part = rows.filter(matches);
          return (
            <Stat
              key={name}
              icon={Icon}
              title={name}
              value={money(sum(part, "tutar"))}
              sub={
                num(tokens(part)) +
                " token · " +
                num(sum(part, "adet")) +
                " çağrı"
              }
            />
          );
        })}
      </div>
      {(count("Fiyatsiz") > 0 || (current && d.eksik.length > 0)) && (
        <p className={warning}>
          Fiyatı eksik modeller · {d.eksik.join(", ") || "önceki dönem"}.{" "}
          {count("Fiyatsiz")} çağrının tutarı toplama dahil değil.{" "}
          {current && "Bütçe ve fiyatlar bölümünden fiyat ekleyin."}
        </p>
      )}
      {count("Belirsiz") + count("Bekliyor") + count("Hata") > 0 && (
        <p className={warning}>
          Hata {count("Hata")} · Bekleyen {count("Bekliyor")} · Ölçülemeyen{" "}
          {count("Belirsiz")}. Bu çağrılar için kesin token bilgisi alınamadı.
          Tahmini harcamayı sağlayıcı hesabınızla karşılaştırın.
        </p>
      )}
      <div
        className={
          current ? "grid min-w-0 gap-4 xl:grid-cols-[minmax(0,1fr)_320px]" : ""
        }
      >
        <Chart data={d} key={d.ay} />
        {current && (
          <Budget
            data={d}
            onEdit={() => {
              setNotice("");
              setEditing(true);
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
          />
        )}
      </div>
      <Breakdown rows={rows} />
    </div>
  );
}
