import Link from "next/link";
import { RefreshCw, Plus } from "lucide-react";
import Landscape from "./Landscape";

const action =
  "inline-flex min-h-10 items-center justify-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold shadow-sm transition disabled:cursor-not-allowed disabled:opacity-60";
export function BannerAction({
  href,
  icon: Icon = Plus,
  secondary = false,
  children,
  ...rest
}) {
  const Component = href ? Link : "button";
  return (
    <Component
      {...(href ? { href } : { type: "button" })}
      {...rest}
      className={
        action +
        (secondary
          ? " bg-white/10 ring-1 ring-inset ring-white/20 text-white hover:bg-white/20"
          : " bg-white text-[#163659] hover:bg-teal-50")
      }
    >
      {Icon && <Icon size={17} aria-hidden="true" />}
      {children}
    </Component>
  );
}
export function RefreshAction({
  onClick,
  disabled,
  loading,
  label = "Listeyi yenile",
  showLabel = false,
}) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={onClick}
      disabled={disabled || loading}
      className={
        action +
        " bg-white/10 text-white ring-1 ring-inset ring-white/25 hover:bg-white/20 " +
        (showLabel ? "" : "w-10 !px-0")
      }
    >
      <RefreshCw size={17} className={loading ? "animate-spin" : ""} />
      {showLabel && label}
    </button>
  );
}
export default function PageBanner({
  title,
  icon: Icon,
  eyebrow,
  description,
  scene = "villa",
  children,
  compact = false,
  embedded = false,
}) {
  return (
    <header
      className={
        "page-banner relative isolate flex shrink-0 flex-wrap items-center gap-x-4 gap-y-4 overflow-hidden text-white " +
        (embedded ? "" : "rounded-2xl ") +
        (compact ? "px-5 py-4" : "p-5 sm:px-7 sm:py-6")
      }
    >
      <div className="banner-copy relative min-w-0 max-w-full">
        <div className="flex items-center gap-2 text-[13px] font-medium text-teal-200">
          <Icon size={17} className="shrink-0" />
          <span className="truncate">{eyebrow}</span>
        </div>
        <h1
          className={
            "mt-1.5 font-bold tracking-tight [overflow-wrap:anywhere] " +
            (compact ? "text-xl" : "text-2xl sm:text-[26px]")
          }
        >
          {title}
        </h1>
        {description && (
          <div className="mt-1 max-w-xl text-[13px] leading-5 text-slate-200 sm:text-sm">
            {description}
          </div>
        )}
      </div>
      <div aria-hidden="true" className="banner-visual">
        <Landscape scene={scene} />
      </div>
      {children && (
        <div className="banner-actions relative flex flex-wrap items-center gap-2">
          {children}
        </div>
      )}
    </header>
  );
}
