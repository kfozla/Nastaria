import { useState } from "react";
import {
  AlertCircle,
  CheckCircle2,
  ImageIcon,
  Loader2,
  RefreshCw,
} from "lucide-react";
import { button, secondary } from "@/components/emlak/drive/driveUtils";

export function Thumbnail({ file }) {
  const [failed, setFailed] = useState(false);
  if (failed) {
    return (
      <div className="flex h-full flex-col items-center justify-center gap-1 text-xs text-slate-500">
        <ImageIcon size={24} /> Önizleme yok
      </div>
    );
  }
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      alt=""
      referrerPolicy="no-referrer"
      loading="lazy"
      src={
        "https://drive.google.com/thumbnail?sz=w400&id=" +
        encodeURIComponent(file.id)
      }
      onError={() => setFailed(true)}
      className="size-full object-cover transition duration-300 group-hover:scale-105"
    />
  );
}

export function JobStatus({ transfer, busy }) {
  const { job, error, canRetry, checkAgain, stopTracking } = transfer;
  if (error) {
    return (
      <div
        role="alert"
        className="space-y-2 rounded-xl bg-amber-50 p-4 text-sm text-amber-900"
      >
        <p className="flex gap-2">
          <AlertCircle size={17} className="shrink-0" />
          {error}
        </p>
        {canRetry && (
          <div className="flex flex-wrap gap-2">
            <button type="button" className={secondary} onClick={checkAgain}>
              <RefreshCw size={15} /> Durumu yenile
            </button>
            <button type="button" className={button} onClick={stopTracking}>
              Takibi bırak
            </button>
          </div>
        )}
      </div>
    );
  }

  if (!busy && !job) return null;
  const titles = {
    Bekliyor: "Aktarım sırada",
    Isleniyor: "Fotoğraflar aktarılıyor",
    Tamamlandi: "Aktarım tamamlandı",
    KismiBasarili: "Bazı fotoğraflar aktarılamadı",
    Basarisiz: "Aktarım başarısız",
  };
  const done =
    (job?.eklenen || 0) + (job?.atlanan || 0) + (job?.basarisiz || 0);
  const warning = ["Basarisiz", "KismiBasarili"].includes(job?.durum);
  const Icon = busy ? Loader2 : warning ? AlertCircle : CheckCircle2;

  return (
    <div
      role="status"
      className={
        "space-y-2 rounded-xl p-4 text-sm " +
        (warning
          ? "bg-amber-50 text-amber-900"
          : busy
            ? "bg-blue-50 text-blue-900"
            : "bg-teal-50 text-teal-900")
      }
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <strong className="flex items-center gap-2">
          <Icon size={18} className={busy ? "animate-spin" : ""} />
          {titles[job?.durum] || "Aktarım başlatılıyor…"}
        </strong>
        {job?.toplam > 0 && (
          <span>
            {done} / {job.toplam}
          </span>
        )}
      </div>
      {busy && (
        <progress
          aria-label="Aktarım ilerlemesi"
          max={job?.toplam || 1}
          value={job?.toplam ? done : undefined}
          className="h-2 w-full accent-blue-600"
        />
      )}
      {job && (
        <p>
          {job.eklenen || 0} eklendi · {job.atlanan || 0} atlandı ·{" "}
          {job.basarisiz || 0} başarısız
        </p>
      )}
      {job?.hatalar?.length > 0 && (
        <ul className="max-h-40 list-disc space-y-1 overflow-auto break-words pl-5 text-xs">
          {job.hatalar.map((text, index) => (
            <li key={index}>{text}</li>
          ))}
        </ul>
      )}
      {!busy && (
        <a
          className="inline-block font-semibold underline underline-offset-2"
          href="#villa-galeri"
        >
          Galeriyi incele
        </a>
      )}
    </div>
  );
}
