"use client";

import { useEffect, useRef, useState } from "react";
import { useAuth } from "@/app/components/auth-guard";
import Link from "next/link";
import { Search, ArrowUpRight, X } from "lucide-react";
import { pages } from "./navigation";

const normalize = (text) =>
  text
    .toLocaleLowerCase("tr-TR")
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .replaceAll("ı", "i");
export default function QuickNavigation() {
  const dialog = useRef(null),
    input = useRef(null);
  const [search, setSearch] = useState("");
  const { user } = useAuth();
  const matches = pages.filter(
    (item) =>
      (!item.adminOnly || user?.role === "Admin") &&
      normalize(item.label + " " + item.group).includes(
        normalize(search.trim()),
      ),
  );
  function open() {
    dialog.current.showModal();
    input.current.focus();
  }
  useEffect(() => {
    function shortcut(e) {
      if (
        (e.ctrlKey || e.metaKey) &&
        e.key.toLowerCase() === "k" &&
        !e.target.closest('input,textarea,select,[contenteditable="true"]') &&
        !document.querySelector("dialog[open], [aria-modal=true]")
      ) {
        e.preventDefault();
        open();
      }
    }
    document.addEventListener("keydown", shortcut);
    return () => document.removeEventListener("keydown", shortcut);
  }, []);
  return (
    <>
      <button
        type="button"
        onClick={open}
        aria-label="Sayfa ara"
        className="flex h-10 items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm text-slate-500 hover:bg-white"
      >
        <Search size={17} />
        <span className="hidden pr-6 md:block">Sayfa ara</span>
        <kbd className="hidden rounded-md border border-slate-200 bg-white px-1.5 text-xs md:block">
          ⌘ / Ctrl K
        </kbd>
      </button>
      <dialog
        aria-label="Sayfa ara"
        ref={dialog}
        onClose={() => setSearch("")}
        onClick={(e) => {
          if (e.currentTarget === e.target) dialog.current.close();
        }}
        className="mx-auto my-auto w-[32rem] max-w-[94vw] rounded-2xl bg-white p-0 shadow-xl backdrop:bg-slate-950/55"
      >
        <div className="flex items-center gap-3 border-b border-slate-200 p-4 text-slate-600">
          <Search size={19} />
          <input
            ref={input}
            aria-label="Sayfa adı"
            className="min-w-0 flex-1 outline-none"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && matches.length)
                dialog.current.querySelector("a")?.click();
            }}
            placeholder="Bir sayfa adı yazın…"
          />
          <button
            type="button"
            aria-label="Aramayı kapat"
            onClick={() => dialog.current.close()}
          >
            <X size={18} />
          </button>
        </div>
        <nav className="max-h-[58dvh] overflow-auto p-2">
          {matches.map(({ label, icon: Icon, group, href }) => (
            <Link
              key={href}
              onClick={() => dialog.current.close()}
              href={href}
              className="flex items-center gap-3 rounded-xl p-3 text-sm text-slate-800 first:bg-blue-50 hover:bg-slate-100"
            >
              <Icon size={18} className="text-blue-600" />
              <span className="flex-1 font-semibold">{label}</span>
              <span className="hidden text-xs text-slate-500 sm:inline">
                {group}
              </span>
              <ArrowUpRight size={15} />
            </Link>
          ))}
          {!matches.length && (
            <p className="p-5 text-center text-sm text-slate-500">
              Eşleşen sayfa yok.
            </p>
          )}
        </nav>
      </dialog>
    </>
  );
}
