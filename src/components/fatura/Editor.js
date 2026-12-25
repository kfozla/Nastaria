"use client";
import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Save, Search, UserRound, FileText } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import {
  write,
  checkSettings,
  explanation,
} from "@/app/services/fatura.service";
import { breakdown, today, date, money } from "./model";
import {
  card,
  title,
  field,
  label,
  primary,
  secondary,
  Message,
  Rows,
  Totals,
  useInvoice,
  Loading,
} from "./ui";

export default function Editor({ cfg, rid, detail, cancel }) {
  const q = useInvoice("/rezervasyon/" + rid + "/oneri", undefined, {
    enabled: !!rid,
    gcTime: 0,
  });
  if (rid && (q.isError || !q.data)) return <Loading query={q} />;
  const offer = rid ? q.data : null;
  if (offer && (offer.ortam !== cfg.ortam || offer.rezervasyonId !== rid))
    return <Message>Rezervasyon ve ortam doğrulanamadı.</Message>;
  if (offer?.aktif && offer.aktif.id !== detail?.fatura.id)
    return (
      <section className={card + " space-y-4 p-6"}>
        <h2 className={title}>Rezervasyon #{rid} için kayıt bulundu</h2>
        <p className="text-sm">
          Bu rezervasyon için {offer.aktif.numara || "bir taslak veya fatura"}{" "}
          zaten var.
        </p>
        <Link className={primary} href={"/faturalar?id=" + offer.aktif.id}>
          Mevcut kaydı aç
        </Link>
      </section>
    );
  return <Form cfg={cfg} offer={offer} detail={detail} cancel={cancel} />;
}

function Form({ cfg, offer, detail, cancel }) {
  const router = useRouter(),
    client = useQueryClient();
  const original = detail?.anlik.istek;
  const buyer = original?.alici || offer?.alici || {};
  const [id, setId] = useState(buyer.kimlik || "");
  const [registration, setRegistration] = useState(null);
  const [busy, setBusy] = useState("");
  const [error, setError] = useState("");
  const [online, setOnline] = useState(!!original?.internet);
  const [payment, setPayment] = useState(
    original?.internet?.odemeSekli || "KREDIKARTI/BANKAKARTI",
  );
  const [gross, setGross] = useState(String(original?.manuelBrut ?? ""));
  const [company, setCompany] = useState(buyer.unvan || "");
  const requestId = useRef(original?.istekId || offer?.istekId);
  const lock = useRef(false);
  const entity = id.length === 10;
  const registered = registration?.kayitli;
  const defaults = original && buyer.kimlik !== id ? {} : buyer;
  const boxes = registration?.kutular || [];
  const initialBox =
    buyer.kimlik === id && boxes.includes(detail?.anlik.kutu)
      ? detail.anlik.kutu
      : boxes.length === 1
        ? boxes[0]
        : "";
  const calc = offer?.hesap ?? breakdown(gross.replace(",", "."), cfg.kdv);
  const maxDate = today();
  const web = original?.internet;

  async function lookup() {
    if (lock.current) return;
    if (!/^\d{10,11}$/.test(id))
      return setError("10 haneli VKN veya 11 haneli TCKN girin.");
    lock.current = true;
    setBusy("lookup");
    setError("");
    setRegistration(null);
    try {
      await checkSettings(cfg);
      const result = await write("/mukellef-sorgula", { kimlik: id });
      if (
        typeof result?.kayitli !== "boolean" ||
        (result.kayitli && !result.kutular?.length)
      )
        throw new Error("Mükellef bilgisi doğrulanamadı.");
      setRegistration(result);
      if (entity && result.unvan) setCompany(result.unvan);
    } catch (e) {
      setError(explanation(e));
    } finally {
      lock.current = false;
      setBusy("");
    }
  }

  async function save(e) {
    e.preventDefault();
    if (lock.current) return;
    if (!registration) return lookup();
    const fd = new FormData(e.currentTarget);
    const get = (key) => String(fd.get(key) || "").trim() || null;
    if (!offer && !calc) return setError("Geçerli bir KDV dahil tutar girin.");
    lock.current = true;
    setBusy("save");
    setError("");
    try {
      requestId.current ??= crypto.randomUUID();
      const taslak = {
        istekId: requestId.current,
        rezervasyonId: offer?.rezervasyonId ?? null,
        alici: {
          kimlik: id,
          ...(entity
            ? { unvan: get("unvan") }
            : { ad: get("ad"), soyad: get("soyad") }),
          vergiDairesi: get("vergiDairesi"),
          eposta: get("eposta"),
          il: get("il"),
          ilce: get("ilce"),
          adres: get("adres"),
        },
        hizmetTarihi: get("hizmetTarihi"),
        not: get("not"),
        postaKutusu: registered ? get("postaKutusu") : null,
        ticari: registered && get("profil") === "ticari",
        internet: online
          ? {
              site: get("site"),
              odemeSekli: payment,
              odemeTarihi: get("odemeTarihi"),
              araci: get("araci"),
            }
          : null,
        ...(!offer
          ? { manuelBrut: calc.brut, manuelHizmet: get("manuelHizmet") }
          : {}),
      };
      await checkSettings(cfg);
      const f = detail
        ? await write(
            "/" + detail.fatura.id,
            { surum: detail.fatura.surum, taslak },
            "put",
          )
        : await write("/taslak", taslak);
      if (!f?.id || f.ortam !== cfg.ortam)
        throw new Error(
          "Taslak sonucu belirsiz. Giden faturaları kontrol edin.",
        );
      await client.invalidateQueries({
        queryKey: ["fatura"],
        refetchType: "none",
      });
      if (detail) {
        await client.refetchQueries({ queryKey: ["fatura", "/" + f.id] });
        cancel();
      } else router.replace("/faturalar?id=" + f.id);
    } catch (e2) {
      setError(explanation(e2));
      lock.current = false;
      setBusy("");
    }
  }

  const input = (key, text, len, required = true, type = "text") => (
    <label className={label}>
      {text}
      <input
        className={field}
        type={type}
        name={key}
        required={required}
        maxLength={len}
        defaultValue={defaults[key] || ""}
      />
    </label>
  );
  return (
    <form
      onSubmit={save}
      autoComplete="off"
      className="grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_330px]"
    >
      <div className="min-w-0 space-y-4">
        <fieldset disabled={!!busy} className={card + " space-y-4 p-4 sm:p-6"}>
          <h2 className={title + " flex items-center gap-2"}>
            <UserRound size={18} /> Alıcı bilgileri
          </h2>
          <div className="flex flex-wrap items-end gap-2">
            <label className={label + " min-w-36 flex-1"}>
              VKN / TCKN
              <input
                className={field}
                inputMode="numeric"
                required
                pattern="[0-9]{10,11}"
                maxLength={11}
                value={id}
                placeholder="10 veya 11 hane"
                onChange={(e) => {
                  setId(e.target.value.replace(/\D/g, ""));
                  setRegistration(null);
                  setCompany("");
                  setError("");
                }}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    lookup();
                  }
                }}
              />
            </label>
            <button type="button" className={secondary} onClick={lookup}>
              <Search size={16} />
              {busy === "lookup" ? "Sorgulanıyor…" : "Mükellef sorgula"}
            </button>
          </div>
          {!registration ? (
            <>
              <p className="text-xs text-slate-500">
                Belge türünü belirlemek için alıcıyı NES üzerinden sorgulayın.
              </p>
              <Message>{error}</Message>
            </>
          ) : (
            <>
              <Message tone="ok">
                {registered
                  ? "e-Fatura mükellefi"
                  : "e-Arşiv · Elektronik teslim"}
                {registration.unvan ? " · " + registration.unvan : ""}
              </Message>
              <div className="grid gap-4 sm:grid-cols-2">
                {registered && (
                  <>
                    <label className={label}>
                      Posta kutusu
                      <select
                        className={field}
                        name="postaKutusu"
                        required
                        defaultValue={initialBox}
                      >
                        <option value="">Kutu seçin</option>
                        {boxes.map((x) => (
                          <option key={x} value={x}>
                            {x}
                          </option>
                        ))}
                      </select>
                    </label>
                    <label className={label}>
                      Senaryo
                      <select
                        className={field}
                        name="profil"
                        defaultValue={
                          original?.ticari && buyer.kimlik === id
                            ? "ticari"
                            : "temel"
                        }
                      >
                        <option value="temel">Temel fatura</option>
                        <option value="ticari">Ticari fatura</option>
                      </select>
                    </label>
                  </>
                )}
                {entity ? (
                  <label className={label + " sm:col-span-2"}>
                    Ünvan
                    <input
                      className={field}
                      name="unvan"
                      value={company}
                      onChange={(e) => setCompany(e.target.value)}
                      required
                      maxLength={200}
                    />
                  </label>
                ) : (
                  <>
                    {input("ad", "Ad", 90)}
                    {input("soyad", "Soyad", 90)}
                  </>
                )}
                {input(
                  "vergiDairesi",
                  entity ? "Vergi dairesi" : "Vergi dairesi (isteğe bağlı)",
                  100,
                  entity,
                )}
                {input(
                  "eposta",
                  registered ? "E-posta (isteğe bağlı)" : "E-posta",
                  250,
                  !registered,
                  "email",
                )}
                {input("il", "İl", 100)}
                {input("ilce", "İlçe", 100)}
                <label className={label + " sm:col-span-2"}>
                  Adres
                  <textarea
                    className={field}
                    name="adres"
                    maxLength={400}
                    rows={2}
                    required
                    defaultValue={defaults.adres || ""}
                  />
                </label>
              </div>
            </>
          )}
        </fieldset>
        <fieldset
          disabled={!!busy}
          className={card + " grid gap-4 p-4 sm:grid-cols-2 sm:p-6"}
        >
          <h2 className={title + " flex items-center gap-2 sm:col-span-2"}>
            <FileText size={18} />
            {offer ? "Villa rezervasyon aracılık hizmeti" : "Hizmet bilgileri"}
          </h2>
          {!offer && (
            <>
              <label className={label + " sm:col-span-2"}>
                Hizmet adı
                <input
                  className={field}
                  name="manuelHizmet"
                  required
                  maxLength={250}
                  defaultValue={original?.manuelHizmet || ""}
                />
              </label>
              <label className={label}>
                KDV dahil tutar (TL)
                <input
                  className={field}
                  inputMode="decimal"
                  placeholder="10000,00"
                  pattern="[0-9]{1,9}([.,][0-9]{1,2})?"
                  title="Binlik ayırıcı kullanmayın. Örnek 10000,00"
                  required
                  value={gross}
                  onChange={(e) => setGross(e.target.value)}
                />
              </label>
            </>
          )}
          <label className={label}>
            Hizmet tarihi
            <input
              className={field}
              type="date"
              name="hizmetTarihi"
              defaultValue={original?.hizmetTarihi || ""}
              max={maxDate}
              required
            />
          </label>
          <label className={label + " sm:col-span-2"}>
            Fatura notu (isteğe bağlı)
            <textarea
              className={field}
              name="not"
              maxLength={500}
              rows={2}
              defaultValue={original?.not || ""}
            />
          </label>
          <label className="flex items-center gap-2 text-sm font-semibold sm:col-span-2">
            <input
              className="size-4"
              type="checkbox"
              checked={online}
              onChange={(e) => setOnline(e.target.checked)}
            />
            İnternet üzerinden satış
          </label>
          {online && (
            <>
              <label className={label}>
                Satış sitesi
                <input
                  className={field}
                  type="url"
                  name="site"
                  required
                  maxLength={300}
                  placeholder="https://"
                  defaultValue={web?.site || ""}
                />
              </label>
              <label className={label}>
                Ödeme tarihi
                <input
                  className={field}
                  type="date"
                  name="odemeTarihi"
                  required
                  max={maxDate}
                  defaultValue={web?.odemeTarihi || ""}
                />
              </label>
              <label className={label}>
                Ödeme şekli
                <select
                  className={field}
                  value={payment}
                  onChange={(e) => setPayment(e.target.value)}
                >
                  <option value="KREDIKARTI/BANKAKARTI">
                    Kredi kartı / Banka kartı
                  </option>
                  <option value="EFT/HAVALE">EFT / Havale</option>
                  <option value="ODEMEARACISI">Ödeme aracısı</option>
                  <option value="KAPIDAODEME">Kapıda ödeme</option>
                </select>
              </label>
              <label className={label}>
                Ödeme aracısı{payment !== "ODEMEARACISI" && " (isteğe bağlı)"}
                <input
                  className={field}
                  name="araci"
                  required={payment === "ODEMEARACISI"}
                  maxLength={150}
                  defaultValue={web?.araci || ""}
                />
              </label>
            </>
          )}
        </fieldset>
      </div>
      <aside className={card + " space-y-4 p-5 xl:sticky xl:top-24"}>
        <h2 className={title}>
          {detail
            ? "Taslağı düzenle"
            : offer
              ? "Rezervasyon #" + offer.rezervasyonId
              : "Bağımsız fatura"}
        </h2>
        {offer ? (
          <>
            <Rows
              values={[
                [
                  "Konaklama",
                  date(offer.girisTarihi) + " – " + date(offer.cikisTarihi),
                ],
                ["Satış tutarı", money(offer.toplamFiyat)],
                ["Komisyon", money(offer.komisyonTutari)],
              ]}
            />
            <p className="text-xs leading-5 text-slate-500">
              Komisyon tutarı rezervasyondan alınır. Alıcının hizmeti alan taraf
              olduğunu kontrol edin.
            </p>
          </>
        ) : (
          !detail && (
            <Link
              className="text-sm font-semibold text-blue-700 hover:underline"
              href="/faturalar?sekme=bekleyen"
            >
              Rezervasyondan oluştur →
            </Link>
          )
        )}
        <Totals data={calc} rate={cfg.kdv} />
        {registration && <Message>{error}</Message>}
        <button
          type="submit"
          className={primary + " w-full"}
          disabled={!!busy || !registration || !calc}
        >
          <Save size={17} />
          {busy === "save"
            ? "Kaydediliyor…"
            : detail
              ? "Değişiklikleri kaydet"
              : "Taslağı kaydet"}
        </button>
        <p className="text-xs leading-5 text-slate-500">
          Kaydettiğiniz taslağı göndermeden önce önizleyip onaylayacaksınız.
        </p>
        {cancel && (
          <button
            className={secondary + " w-full"}
            type="button"
            disabled={!!busy}
            onClick={cancel}
          >
            Düzenlemeden çık
          </button>
        )}
      </aside>
    </form>
  );
}
