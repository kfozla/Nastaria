"use client";

import { useAuth } from "@/app/components/auth-guard";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useRef, useEffect } from "react";
import { X, PanelLeftClose, PanelLeftOpen, House } from "lucide-react";
import { activePage, groups } from "./navigation";
import Image from "next/image";

export default function Sidebar({ compact = false, onClose, onToggle }) {
  const { user } = useAuth();
  const pathname = usePathname();
  const { href } = activePage(pathname);
  const menu = useRef(null);
  const Toggle = compact ? PanelLeftOpen : PanelLeftClose;
  const toggleLabel = compact ? "Menüyü genişlet" : "Menüyü daralt";
  useEffect(() => {
    const list = menu.current;
    const link = list.querySelector('[aria-current="page"]');
    if (!link) return;
    const box = link.getBoundingClientRect(),
      viewport = list.getBoundingClientRect();
    if (box.bottom > viewport.bottom || box.top < viewport.top)
      list.scrollTop += box.top - viewport.top - viewport.height / 2;
  }, [href, compact]);
  return (
    <div className="flex h-full flex-col bg-linear-to-b from-[#11243d] via-[#102139] to-[#0e1b30] text-slate-200">
      <div className="flex h-[68px] shrink-0 items-center justify-between border-b border-white/10 px-5">
        <Link
          href="/dashboard"
          onClick={onClose}
          className="flex items-center gap-3"
          aria-label="Nastaria ana sayfa"
        >
          <span className="relative grid size-10 place-items-center rounded-xl bg-white text-slate-900">
            <Image
              src="/images/nastaria-icon.png"
              alt="Nastaria"
              width={40}
              height={40}
              className="h-auto w-6 rounded-lg"
            />
          </span>
          {!compact && (
            <span className="text-lg font-bold tracking-tight text-white">
              Nastaria
              <span className="block text-[10px] font-medium tracking-[.16em] text-teal-100/80 uppercase">
                Yönetim Paneli
              </span>
            </span>
          )}
        </Link>
        {onClose && (
          <button
            type="button"
            aria-label="Menüyü kapat"
            onClick={onClose}
            className="p-2"
          >
            <X size={21} />
          </button>
        )}
      </div>
      <nav
        ref={menu}
        aria-label="Yönetim menüsü"
        className="panel-scroll min-h-0 flex-1 overflow-y-auto px-3 py-4"
      >
        {groups.map((group) => (
          <section
            key={group.title}
            className={
              compact
                ? "border-b border-white/10 py-1 last:border-0"
                : "mb-5 last:mb-0"
            }
          >
            <h2
              className={
                compact
                  ? "sr-only"
                  : "mb-1 px-3 text-[10px] font-semibold uppercase tracking-[.14em] text-slate-400"
              }
            >
              {group.title}
            </h2>
            {group.items
              .filter((item) => !item.adminOnly || user?.role === "Admin")
              .map(({ label, href: to, icon: Icon }) => {
                const active = href === to;
                return (
                  <Link
                    key={to}
                    href={to}
                    aria-label={label}
                    title={compact ? label : undefined}
                    onClick={onClose}
                    aria-current={active ? "page" : undefined}
                    className={
                      "my-0.5 flex min-h-10 items-center justify-center gap-3 rounded-xl px-3 py-2 text-[13px] font-medium transition-colors " +
                      (active
                        ? "bg-blue-600 text-white shadow-sm"
                        : "text-slate-300 hover:bg-white/10 hover:text-white")
                    }
                  >
                    <Icon
                      size={18}
                      strokeWidth={active ? 2.25 : 1.8}
                      className={active ? "text-white" : "text-teal-100/80"}
                    />
                    {!compact && (
                      <>
                        <span className="flex-1">{label}</span>
                        {active && (
                          <span className="size-1.5 rounded-full bg-white" />
                        )}
                      </>
                    )}
                  </Link>
                );
              })}
          </section>
        ))}
      </nav>
      {onToggle && (
        <div className="border-t border-white/10 p-3">
          <button
            type="button"
            className="flex w-full items-center justify-center gap-3 rounded-xl py-2 text-xs font-medium text-slate-300 hover:bg-white/10"
            title={toggleLabel}
            aria-label={toggleLabel}
            onClick={onToggle}
          >
            <Toggle size={18} />
            {!compact && toggleLabel}
          </button>
        </div>
      )}
    </div>
  );
}
