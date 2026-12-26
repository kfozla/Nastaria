"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import {
  Radio,
  MessagesSquare,
  ShieldCheck,
  Save,
  Loader2,
  Plug,
  ArrowUpRight,
  Settings2,
  AlertTriangle,
} from "lucide-react";
import { Notice } from "@/components/common/Controls";
import { settingsQuery, updateSettings } from "@/app/services/aiSatis.service";
import {
  channels,
  modes,
  stamp,
  primary,
  secondary,
  panel,
  Heading,
  field,
  Switch,
  ErrorBox,
} from "./ui";

function Status({ info, admin }) {
  return (
    <section className={panel + " p-5"}>
      <Heading icon={ShieldCheck} title="Sunucu durumu">
        API yapılandırması
      </Heading>
      <dl className="mt-4 space-y-3 text-[13px]">
        {[
          ["Asistan servisi", info.acik, "Açık", "Kapalı"],
          ["Canlı gönderim", info.canli, "Açık", "Kapalı"],
          ["Model ayarları", info.modelHazir, "Tanımlı", "Eksik"],
          ["Teklif adresi", info.linkHazir, "Tanımlı", "Eksik"],
        ].map(([name, ok, yes, no]) => (
          <div key={name} className="flex items-center justify-between gap-2">
            <dt className="text-slate-600">{name}</dt>
            <dd
              className={
                "flex items-center gap-1.5 font-semibold " +
                (ok ? "text-teal-700" : "text-amber-800")
              }
            >
              <span className="size-2 rounded-full bg-current" />
              {ok ? yes : no}
            </dd>
          </div>
        ))}
      </dl>
      <p className="mt-4 border-t border-slate-100 pt-3 text-xs leading-5 text-slate-500">
        Sohbet izinleri Yapay Zekâ Ayarları bölümünden yönetilir. İzin durumunu
        Operasyon Merkezi’nde müşteri konuşmasını açarak görebilirsiniz.
      </p>
      {admin && (
        <Link
          href="/yapay-zeka-ayarlari"
          className="mt-3 flex items-center gap-2 text-sm font-semibold text-blue-700"
        >
          <Settings2 size={16} /> Yapay Zekâ Ayarları <ArrowUpRight size={15} />
        </Link>
      )}
      <Link
        href="/ayarlar?tab=entegrasyonlar"
        className="mt-3 inline-flex items-center gap-2 text-sm font-semibold text-blue-700"
      >
        <Plug size={16} /> Bağlı hesapları yönet <ArrowUpRight size={15} />
      </Link>
    </section>
  );
}

function validate(data, info) {
  if (!data.karsilama.trim()) return "Karşılama mesajı boş bırakılamaz.";
  if (channels.some((c) => data[c.key] === "Otomatik")) {
    if (!info.acik || !info.canli || !info.modelHazir)
      return "Otomatik yanıt için Yapay Zekâ Ayarları bölümünde asistanı, canlı gönderimi ve model ayarlarını etkinleştirin.";
    if (data.linkPaylas && !info.linkHazir)
      return "Teklif adresini Yapay Zekâ Ayarları bölümünde tanımlayın veya link paylaşımını kapatın.";
  }
  return "";
}
export default function Settings({ info, admin }) {
  const client = useQueryClient();
  const dialog = useRef(null);
  const [edit, setEdit] = useState(null);
  const [notice, setNotice] = useState("");
  const form = edit?.value ?? info.ayar;
  const changed = !!edit && JSON.stringify(info.ayar) !== JSON.stringify(form);
  const conflict = changed && edit.version !== info.degisim;
  const live = channels
    .filter((c) => form[c.key] === "Otomatik")
    .map((c) => c.name);
  const warning = conflict
    ? "Ayarlar başka bir yerde değişti. Vazgeç ile güncel ayarlara dönün."
    : validate(form, info);
  const save = useMutation({
    mutationFn: async (value) => {
      const latest = await client.fetchQuery({
        ...settingsQuery,
        staleTime: 0,
      });
      if (latest.degisim !== info.degisim) throw new Error("Ayarlar değişti.");
      return updateSettings(value);
    },
    onSuccess: async (saved) => {
      client.setQueryData(settingsQuery.queryKey, (old) => ({
        ...old,
        ayar: saved,
      }));
      setEdit(null);
      setNotice("Asistan ayarları kaydedildi.");
      await client.invalidateQueries({ queryKey: ["ai-satis"] });
      client.invalidateQueries({ queryKey: ["operations"] });
    },
  });
  function change(key, value) {
    setNotice("");
    save.reset();
    setEdit({
      version: edit?.version ?? info.degisim,
      value: { ...form, [key]: value },
    });
  }
  function apply() {
    if (!warning && changed && !save.isPending)
      save.mutate({ ...form, karsilama: form.karsilama.trim() });
  }
  function submit(event) {
    event.preventDefault();
    if (!admin || !changed || warning || save.isPending) return;
    if (live.length) dialog.current.showModal();
    else apply();
  }
  return (
    <form onSubmit={submit} className="space-y-4">
      <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_340px]">
        <fieldset
          className="min-w-0 space-y-5"
          disabled={!admin || save.isPending}
        >
          <section className={panel + " p-5 sm:p-6"}>
            <Heading icon={Radio} title="Mesaj kanalları">
              Her kanalın müşterilere nasıl yanıt vereceğini seçin.
            </Heading>
            <div className="mt-5 grid gap-3 md:grid-cols-2">
              {channels.map(({ key, name, Icon, color }) => (
                <section
                  key={key}
                  className="min-w-0 rounded-2xl border border-slate-200 p-4"
                >
                  <h3 className="flex items-center gap-2.5 text-sm font-bold">
                    <span
                      className={
                        "grid size-9 place-items-center rounded-xl " + color
                      }
                    >
                      <Icon size={22} />
                    </span>
                    {name}
                  </h3>
                  <div
                    role="group"
                    aria-label={name}
                    className="mt-4 flex rounded-xl bg-slate-100 p-1"
                  >
                    {Object.entries(modes).map(([id, label]) => (
                      <button
                        key={id}
                        aria-label={name + " " + label}
                        aria-pressed={form[key] === id}
                        onClick={() => change(key, id)}
                        type="button"
                        className={
                          "min-h-9 flex-1 rounded-lg px-1.5 text-xs font-semibold " +
                          (form[key] === id
                            ? "bg-white text-teal-800 shadow-sm ring-1 ring-slate-200"
                            : "text-slate-600 hover:text-slate-900")
                        }
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                  <p className="mt-3 text-xs leading-5 text-slate-600">
                    {
                      {
                        Kapali: "Mesajları yalnız ekibiniz yanıtlar.",
                        Oneri:
                          "Asistan taslak hazırlar. Gönderimi ekibiniz yapar.",
                        Otomatik:
                          "Asistan izinli sohbetlere doğrudan yanıt verir.",
                      }[form[key]]
                    }
                  </p>
                </section>
              ))}
            </div>
            {(!info.acik || !info.modelHazir) && (
              <p className="mt-3 text-xs text-amber-800">
                Otomatik işleme ve öneriler için asistan servisi ve model
                ayarları gerekir.
              </p>
            )}
          </section>
          <section className={panel + " p-5 sm:p-6"}>
            <Heading icon={Settings2} title="Yanıt ve rezervasyon kuralları">
              Bu tercihler iki kanal için de geçerlidir.
            </Heading>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              {[
                ["beklemeSaniye", "Mesaj birleştirme süresi", 20, "sn"],
                ["oneriSayisi", "Önerilecek villa sayısı", 6, "villa"],
              ].map(([key, label, max, unit]) => (
                <label
                  key={key}
                  className="space-y-2 text-[13px] font-semibold text-slate-700"
                >
                  <span>{label}</span>
                  <select
                    className={field}
                    value={form[key]}
                    onChange={(e) => change(key, Number(e.target.value))}
                  >
                    {Array.from({ length: max }, (_, i) => (
                      <option key={i} value={i + 1}>
                        {i + 1} {unit}
                      </option>
                    ))}
                  </select>
                </label>
              ))}
            </div>
            <div className="mt-3 divide-y divide-slate-100">
              {[
                [
                  "linkPaylas",
                  "Teklif linki paylaş",
                  "Otomatik yanıtta, uygun villaları içeren bir bağlantı gönderir.",
                ],
                [
                  "sssKullan",
                  "Sıkça sorulan soruları kullan",
                  "Yanıtlar için işletmenin aktif SSS kayıtlarından yararlanır.",
                ],
                [
                  "rezervasyonAc",
                  "Bekleyen rezervasyon oluştur",
                  "Otomatik modda müşteri özeti 10 dakika içinde onaylarsa talep açar. Kesin onay ekibinizde kalır.",
                ],
              ].map(([key, title, detail]) => (
                <Switch
                  key={key}
                  title={title}
                  checked={form[key]}
                  onChange={(val) => change(key, val)}
                >
                  {detail}
                </Switch>
              ))}
            </div>
            {form.rezervasyonAc && (
              <p className="rounded-xl bg-amber-50 p-3 text-xs text-amber-900">
                Bekleyen talepler Emlak Ara sonuçlarında müsaitliği etkiler.
              </p>
            )}
          </section>
        </fieldset>
        <aside className="min-w-0 space-y-5">
          <Status info={info} admin={admin} />
          <section className={panel + " p-5"}>
            <Heading icon={MessagesSquare} title="Karşılama mesajı">
              İlk selamlamada gönderilecek metin
            </Heading>
            <textarea
              className={field + " mt-4 resize-y leading-6"}
              rows={5}
              aria-label="Karşılama mesajı"
              disabled={!admin || save.isPending}
              value={form.karsilama}
              onChange={(e) => change("karsilama", e.target.value)}
              maxLength={400}
              required
            />
            <p className="text-right text-xs text-slate-500">
              {form.karsilama.length} / 400
            </p>
            <div className="mt-3 rounded-xl bg-teal-50 p-3 text-xs leading-5 text-teal-900">
              Asistan, mesajın sonuna temsilciye ulaşma bilgisini otomatik
              ekler.
            </div>
          </section>
        </aside>
      </div>
      <div className={changed ? "sticky bottom-2 z-10 space-y-2" : "space-y-2"}>
        {warning && admin && <ErrorBox error={warning} />}
        {!conflict && <ErrorBox error={save.error} />}
        <Notice message={notice} onClose={() => setNotice("")} />
        {admin && (
          <div
            className={
              panel +
              " flex flex-wrap items-center justify-between gap-2 p-3 sm:px-5"
            }
          >
            <p className="text-xs text-slate-600">
              {changed
                ? "Kaydedilmemiş değişiklikler"
                : "Son kayıt · " + stamp(info.degisim)}
            </p>
            <div className="flex flex-wrap gap-2">
              {changed && (
                <button
                  type="button"
                  className={secondary}
                  disabled={save.isPending}
                  onClick={() => {
                    setEdit(null);
                    save.reset();
                  }}
                >
                  Vazgeç
                </button>
              )}
              <button
                type="submit"
                className={primary}
                disabled={!changed || !!warning || save.isPending}
              >
                {save.isPending ? (
                  <Loader2 className="animate-spin" size={17} />
                ) : (
                  <Save size={17} />
                )}
                Ayarları kaydet
              </button>
            </div>
          </div>
        )}
      </div>
      <dialog
        aria-labelledby="live-title"
        className="m-auto w-[min(440px,92vw)] rounded-2xl p-6 text-slate-900 shadow-xl backdrop:bg-slate-900/50"
        ref={dialog}
      >
        <AlertTriangle className="mb-3 text-amber-600" />
        <h2 id="live-title" className="text-lg font-bold">
          Canlı yanıt ayarlarını kaydet?
        </h2>
        <p className="my-4 text-sm leading-6">
          {live.join(" ve ")} üzerinden izinli sohbetlere gerçek mesaj
          gönderilebilir.{" "}
          {form.rezervasyonAc
            ? "Müşteri onayıyla gerçek bekleyen rezervasyonlar oluşturulabilir."
            : "Asistan rezervasyon oluşturmayacak."}
        </p>
        <div className="flex flex-wrap justify-end gap-2">
          <button
            type="button"
            className={secondary}
            onClick={() => dialog.current.close()}
          >
            Geri dön
          </button>
          <button
            type="button"
            className={primary}
            disabled={!!warning || !admin}
            onClick={() => {
              dialog.current.close();
              apply();
            }}
          >
            Onayla ve kaydet
          </button>
        </div>
      </dialog>
    </form>
  );
}
