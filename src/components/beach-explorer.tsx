"use client";
import dynamic from "next/dynamic";
import { useMemo, useState } from "react";
import { Link } from "@/i18n/navigation";
import type { Condition, Zone } from "@/lib/types";
import type { Locale } from "@/messages";
import { StatusBadge } from "./status-badge";

export interface ExplorerPoint { id: number; beach: string; reference: string; zone: Zone; lat: number; lng: number; condition: Condition; collection: string | null; collectionLabel?: string | null; score: number | null; rank: number | null }

const displayDate = (p: ExplorerPoint) => p.collectionLabel ?? p.collection?.split("-").reverse().join("/") ?? null;
export interface ExplorerLabels { list: string; map: string; all: string; zones: Record<Zone, string>; status: Record<Condition, string>; point: string; score: string; collection: string; details: string; waze: string; gmaps: string; directions: string }

const BeachMap = dynamic(() => import("./beach-map").then((m) => m.BeachMap), { ssr: false, loading: () => <div className="h-full w-full animate-pulse rounded-2xl bg-muted" /> });

export function BeachExplorer({ points, labels, locale, defaultView = "list", desktopSplit = true }: { points: ExplorerPoint[]; labels: ExplorerLabels; locale: Locale; defaultView?: "list" | "map"; desktopSplit?: boolean }) {
  const [view, setView] = useState<"list" | "map">(defaultView);
  const [zone, setZone] = useState<Zone | "all">("all");
  const [hover, setHover] = useState<number | null>(null);
  const filtered = useMemo(() => points.filter((p) => zone === "all" || p.zone === zone), [points, zone]);
  const zones: (Zone | "all")[] = ["all", "norte", "leste", "sul", "centro"];
  const chip = (active: boolean) => "min-h-11 rounded-full border px-4 text-sm font-semibold " + (active ? "bg-primary text-primary-foreground border-primary" : "bg-card hover:bg-accent");
  return (
    <div className={desktopSplit ? "lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:gap-6" : ""}>
      <div>
        <div className="mb-3 flex flex-wrap gap-2" role="group" aria-label={labels.list + " / " + labels.map}>
          <button type="button" className={chip(view === "list") + (desktopSplit ? " lg:hidden" : "")} aria-pressed={view === "list"} onClick={() => setView("list")}>{labels.list}</button>
          <button type="button" className={chip(view === "map") + (desktopSplit ? " lg:hidden" : "")} aria-pressed={view === "map"} onClick={() => setView("map")}>{labels.map}</button>
        </div>
        <div className="mb-4 flex flex-wrap gap-2" role="group" aria-label="Zona">
          {zones.map((z) => (<button key={z} type="button" className={chip(zone === z)} aria-pressed={zone === z} onClick={() => setZone(z)}>{z === "all" ? labels.all : labels.zones[z]}</button>))}
        </div>
        <ul className={(view === "list" ? "" : "hidden ") + (desktopSplit ? "lg:block " : "") + "divide-y rounded-2xl border bg-card"}>
          {filtered.map((p) => (
            <li key={p.id} onMouseEnter={() => setHover(p.id)} onMouseLeave={() => setHover(null)} onFocus={() => setHover(p.id)} className={"flex flex-wrap items-center justify-between gap-2 p-3 " + (hover === p.id ? "bg-accent" : "")}>
              <div className="min-w-0">
                <Link href={"/pontos/" + p.id} locale={locale} className="font-semibold underline-offset-2 hover:underline">{p.beach}</Link>
                <p className="text-sm text-muted-foreground">{labels.point} {p.id} · {labels.zones[p.zone]}{p.score != null ? " · " + labels.score + " " + p.score : ""}</p>
                {p.collection && <p className="text-sm text-muted-foreground">{labels.collection}: <time dateTime={p.collection}>{displayDate(p)}</time></p>}
              </div>
              <StatusBadge condition={p.condition} label={labels.status[p.condition]} />
            </li>
          ))}
        </ul>
      </div>
      <div className={(view === "map" ? "" : "hidden ") + (desktopSplit ? "lg:block" : "")}>
        <div className="h-[70vh] min-h-[420px] lg:sticky lg:top-4">
          <BeachMap points={filtered} labels={labels} locale={locale} highlight={hover} />
        </div>
      </div>
    </div>
  );
}
