"use client";

import { useState } from "react";
import {
  MapPin,
  Minus,
  Plus,
  ArrowUp,
  ArrowDown,
  ArrowLeft,
  ArrowRight,
} from "lucide-react";
import Image from "next/image";
import { button, note } from "./common";

function project(lat, lng, z) {
  const scale = 256 * 2 ** z;
  const r = (Math.max(-85.0511, Math.min(85.0511, lat)) * Math.PI) / 180;
  return [
    ((lng + 180) / 360) * scale,
    ((1 - Math.asinh(Math.tan(r)) / Math.PI) * scale) / 2,
  ];
}
function unproject(x, y, z) {
  const scale = 256 * 2 ** z;
  return [
    (Math.atan(
      Math.sinh(Math.PI * (1 - 2 * Math.min(1, Math.max(0, y / scale)))),
    ) *
      180) /
      Math.PI,
    (((((x / scale) * 360) % 360) + 360) % 360) - 180,
  ];
}
export default function MapPicker({ lat, lng, pick }) {
  const valid =
    lat !== "" &&
    lng !== "" &&
    Math.abs(lat) <= 85.0511 &&
    Math.abs(lng) <= 180;
  const [center, move] = useState(valid ? [+lat, +lng] : [36.2667, 29.4167]);
  const [zoom, setZoom] = useState(valid ? 15 : 11);
  const [cx, cy] = project(...center, zoom);
  const [px, py] = project(+lat, +lng, zoom);
  const tiles = [];
  for (
    let x = Math.floor((cx - 320) / 256);
    x <= Math.floor((cx + 320) / 256);
    x++
  )
    for (
      let y = Math.floor((cy - 130) / 256);
      y <= Math.floor((cy + 130) / 256);
      y++
    ) {
      const n = 2 ** zoom;
      if (y < 0 || y >= n) continue;
      const url =
        "https://tile.openstreetmap.org/" +
        zoom +
        "/" +
        ((x + n) % n) +
        "/" +
        y +
        ".png";
      tiles.push(
        <Image
          key={url}
          unoptimized
          width={256}
          height={256}
          src={url}
          alt=""
          draggable={false}
          className="pointer-events-none absolute max-w-none"
          style={{
            left: "50%",
            top: "50%",
            transform:
              "translate(" +
              Math.round(256 * x - cx) +
              "px," +
              Math.round(256 * y - cy) +
              "px)",
          }}
        />,
      );
    }
  function select(e) {
    const rect = e.currentTarget.getBoundingClientRect();
    const [a, b] = unproject(
      cx + e.clientX - rect.left - rect.width / 2,
      cy + e.clientY - rect.top - rect.height / 2,
      zoom,
    );
    pick({ latitude: +a.toFixed(6), longitude: +b.toFixed(6) });
  }
  return (
    <div className="space-y-2">
      <p className={note}>
        Haritada noktaya tıklayın. Konumu ve yakınlaştırmayı oklarla
        ayarlayabilirsiniz.
      </p>
      <div className="relative overflow-hidden rounded-xl border border-slate-200">
        <div
          onClick={select}
          className="relative h-[260px] cursor-crosshair bg-slate-100"
        >
          {tiles}
          {valid && (
            <MapPin
              size={30}
              className="pointer-events-none absolute fill-blue-600 text-white drop-shadow-md"
              style={{
                top: "50%",
                left: "50%",
                transform:
                  "translate(" +
                  (px - cx - 15) +
                  "px," +
                  (py - cy - 30) +
                  "px)",
              }}
            />
          )}
        </div>
        <a
          target="_blank"
          rel="noreferrer"
          className="absolute bottom-0 right-0 bg-white/95 p-1 text-xs text-blue-800 underline"
          href="https://www.openstreetmap.org/copyright"
        >
          © OpenStreetMap contributors
        </a>
      </div>
      <div className="flex flex-wrap gap-1">
        {[
          [ArrowLeft, -140, 0, "Batı"],
          [ArrowRight, 140, 0, "Doğu"],
          [ArrowUp, 0, -100, "Kuzey"],
          [ArrowDown, 0, 100, "Güney"],
        ].map(([Glyph, x, y, name]) => (
          <button
            key={name}
            type="button"
            className={button}
            aria-label={name}
            onClick={() => move(unproject(cx + x, cy + y, zoom))}
          >
            <Glyph size={15} />
          </button>
        ))}
        <button
          type="button"
          className={button}
          aria-label="Yakınlaştır"
          disabled={zoom >= 19}
          onClick={() => setZoom(zoom + 1)}
        >
          <Plus size={15} />
        </button>
        <button
          type="button"
          className={button}
          aria-label="Uzaklaştır"
          disabled={zoom <= 3}
          onClick={() => setZoom(zoom - 1)}
        >
          <Minus size={15} />
        </button>
        <button
          type="button"
          className={button}
          disabled={!valid}
          onClick={() => move([+lat, +lng])}
        >
          Noktaya git
        </button>
      </div>
    </div>
  );
}
