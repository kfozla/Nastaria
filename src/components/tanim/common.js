"use client";

import { useState, useEffect } from "react";
import {
  Waves,
  ShoppingCart,
  Utensils,
  Plane,
  Hospital,
  Pill,
  Building2,
  Bus,
  CigaretteOff,
  PawPrint,
  PartyPopper,
  Baby,
  Users,
  UserPlus,
  Music,
  Zap,
  Droplets,
  Wifi,
  Trees,
  BedDouble,
  Shirt,
  Flame,
  Car,
  Coffee,
  MapPin,
  ShieldCheck,
  Bath,
  KeyRound,
  House,
  Wind,
  Sun,
  ParkingSquare,
  Clock,
  Camera,
  Heart,
  Check,
  Ship,
  Mountain,
} from "lucide-react";
import api from "@/app/lib/apiClient";
export const icons = {
  Waves,
  ShoppingCart,
  Utensils,
  Plane,
  Hospital,
  Pill,
  Building2,
  Bus,
  CigaretteOff,
  PawPrint,
  PartyPopper,
  Baby,
  Users,
  UserPlus,
  Music,
  Zap,
  Droplets,
  Wifi,
  Trees,
  BedDouble,
  Shirt,
  Flame,
  Car,
  Coffee,
  MapPin,
  ShieldCheck,
  Bath,
  KeyRound,
  House,
  Wind,
  Sun,
  ParkingSquare,
  Clock,
  Camera,
  Heart,
  Check,
  Ship,
  Mountain,
};
export function Icon({ name, size = 19 }) {
  const Glyph = Object.hasOwn(icons, name) ? icons[name] : MapPin;
  return <Glyph size={size} strokeWidth={1.8} />;
}
export const states = {
  kural: { yasak: "Yasak", izinli: "İzinli", kosullu: "Koşullu" },
  hizmet: { dahil: "Dahil", ek: "Ek ücretli", haric: "Dahil değil" },
};
export const label =
  "block min-w-0 space-y-1.5 text-sm font-semibold text-slate-700";
export const input =
  "block w-full min-w-0 rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm font-normal text-slate-800 outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-50 disabled:bg-slate-50 disabled:text-slate-400";
export const button =
  "inline-flex min-h-10 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-3 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50";
export const primary =
  "inline-flex min-h-10 items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 text-sm font-semibold text-white shadow-sm hover:bg-blue-700 disabled:opacity-50";
export const note = "text-xs leading-5 text-slate-500";
export function Badge({ tur, value }) {
  const color = ["izinli", "dahil"].includes(value)
    ? "bg-emerald-50 text-emerald-700"
    : ["kosullu", "ek"].includes(value)
      ? "bg-amber-50 text-amber-800"
      : "bg-rose-50 text-rose-700";
  return (
    <span
      className={
        "inline-flex rounded-lg px-2.5 py-1 text-xs font-semibold " + color
      }
    >
      {states[tur]?.[value]}
    </span>
  );
}
export function useDefinitions(form = true) {
  const [data, set] = useState(null),
    [failed, fail] = useState(false),
    [revision, revise] = useState(0);
  useEffect(() => {
    const c = new AbortController();
    api
      .get("/emlak-tanim", { params: { form }, signal: c.signal })
      .then(({ data }) => {
        if (!Array.isArray(data?.tanimlar)) throw Error();
        if (!c.signal.aborted) set(data);
      })
      .catch(() => {
        if (!c.signal.aborted) fail(true);
      });
    return () => c.abort();
  }, [revision, form]);
  return {
    data,
    failed,
    reload: () => {
      fail(false);
      set(null);
      revise((v) => v + 1);
    },
  };
}
export function Retry({ reload }) {
  return (
    <div
      className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900"
      role="alert"
    >
      Emlak tanımları yüklenemedi.
      <button type="button" className={button} onClick={reload}>
        Yeniden dene
      </button>
    </div>
  );
}
