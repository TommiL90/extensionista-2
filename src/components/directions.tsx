"use client";
import { LocateFixed, Navigation } from "lucide-react";
import { useState } from "react";
import { gmapsUrl, wazeUrl } from "@/lib/links";

/** Botões "Como chegar". A localização fica só em memória/sessionStorage; nunca vai ao servidor nem a analytics. */
export function Directions({ lat, lng, labels }: { lat: number; lng: number; labels: { waze: string; gmaps: string; useLocation: string; note: string; ok: string } }) {
  const [origin, setOrigin] = useState<{ lat: number; lng: number } | undefined>(() => {
    if (typeof window === "undefined") return undefined;
    const s = sessionStorage.getItem("qp-origin");
    return s ? JSON.parse(s) : undefined;
  });
  const btn = "inline-flex min-h-12 items-center gap-2 rounded-xl px-4 font-semibold";
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-2">
        <a className={btn + " bg-primary text-primary-foreground"} href={wazeUrl(lat, lng)} target="_blank" rel="noopener noreferrer"><Navigation className="size-5" aria-hidden="true" />{labels.waze}</a>
        <a className={btn + " border bg-card"} href={gmapsUrl(lat, lng, origin)} target="_blank" rel="noopener noreferrer"><Navigation className="size-5" aria-hidden="true" />{labels.gmaps}</a>
        <button type="button" className={btn + " border bg-secondary text-secondary-foreground"} onClick={() => navigator.geolocation?.getCurrentPosition((pos) => {
          const o = { lat: Number(pos.coords.latitude.toFixed(4)), lng: Number(pos.coords.longitude.toFixed(4)) };
          sessionStorage.setItem("qp-origin", JSON.stringify(o));
          setOrigin(o);
        })}><LocateFixed className="size-5" aria-hidden="true" />{labels.useLocation}</button>
      </div>
      <p className="text-sm text-muted-foreground" aria-live="polite">{origin ? labels.ok + " " : ""}{labels.note}</p>
    </div>
  );
}
