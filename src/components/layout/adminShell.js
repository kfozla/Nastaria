"use client";

import { useState, useRef, useEffect } from "react";
import { usePathname } from "next/navigation";
import Sidebar from "./sidebar";
import Header from "./header";

export default function AdminShell({ children }) {
  const [compact, setCompact] = useState(false);
  const mobile = useRef(null);
  const pathname = usePathname();
  useEffect(() => {
    const dialog = mobile.current;
    dialog.close();
    const wide = window.matchMedia("(min-width: 1024px)");
    const close = () => dialog.close();
    wide.addEventListener("change", close);
    return () => wide.removeEventListener("change", close);
  }, [pathname]);
  return (
    <div className="min-h-dvh bg-slate-50 text-slate-900">
      <a
        className="sr-only z-[400] focus:not-sr-only focus:fixed focus:bg-white focus:p-3"
        href="#panel-main"
      >
        İçeriğe geç
      </a>
      <aside
        className={
          "fixed inset-y-0 left-0 z-40 hidden lg:block " +
          (compact ? "w-20" : "w-64")
        }
      >
        <Sidebar
          compact={compact}
          onToggle={() => setCompact((value) => !value)}
        />
      </aside>
      <dialog
        ref={mobile}
        id="panel-navigation"
        aria-label="Panel menüsü"
        className="m-0 h-dvh max-h-dvh w-72 max-w-[88vw] bg-transparent p-0 backdrop:bg-slate-950/55 backdrop:backdrop-blur-sm"
        onClick={(e) => {
          if (e.target === e.currentTarget) mobile.current.close();
        }}
      >
        <Sidebar onClose={() => mobile.current.close()} />
      </dialog>
      <div
        className={
          "flex min-h-dvh min-w-0 flex-col " +
          (compact ? "lg:pl-20" : "lg:pl-64")
        }
      >
        <Header onMenuClick={() => mobile.current.showModal()} />
        <main
          id="panel-main"
          className="min-w-0 flex-1 px-3 py-5 sm:px-6 lg:px-8 lg:py-7"
        >
          <div className="mx-auto w-full min-w-0 max-w-[1560px]">
            {children}
          </div>
        </main>
        <footer className="py-4 text-center text-xs font-medium text-slate-500">
          Nastaria · Yönetim paneli
        </footer>
      </div>
    </div>
  );
}
