"use client";
import { ChevronRight, Navigation, X } from "lucide-react";
import { useMemo, useState } from "react";
import { Map, MapControls, MapMarker, MarkerContent } from "@/components/ui/map";
import { Link } from "@/i18n/navigation";
import { gmapsUrl, wazeUrl } from "@/lib/links";
import { cn } from "@/lib/utils";
import type { Locale } from "@/messages";
import type { ExplorerLabels, ExplorerPoint } from "./beach-explorer";
import { ShorelineBead, StatusBadge } from "./status-badge";

function Pin({ p, active }: { p: ExplorerPoint; active: boolean }) {
  const ring = active ? " scale-125 ring-4 ring-sun" : "";
  if (p.rank) {
    return (
      <span
        className={cn(
          "font-display flex size-8 items-center justify-center rounded-full border-[3px] border-sun bg-primary text-sm text-white shadow transition-transform",
          ring,
        )}
      >
        {p.rank}
      </span>
    );
  }
  if (p.condition === "PROPRIA") {
    return (
      <span
        className={cn(
          "flex size-6 items-center justify-center rounded-full border-[2.5px] border-white bg-propria-solid text-[11px] font-bold text-white shadow transition-transform",
          ring,
        )}
        aria-hidden="true"
      >
        ✓
      </span>
    );
  }
  if (p.condition === "IMPROPRIA") {
    return (
      <span
        className={cn(
          "flex size-5 rotate-45 items-center justify-center border-[2.5px] border-white bg-impropria-solid shadow transition-transform",
          ring,
        )}
        aria-hidden="true"
      >
        <span className="-rotate-45 text-[10px] font-bold text-white">✕</span>
      </span>
    );
  }
  return (
    <span
      className={cn(
        "block size-5 rounded-full border-[2.5px] border-dashed border-stale-foreground bg-white shadow transition-transform",
        ring,
      )}
      aria-hidden="true"
    />
  );
}

export function BeachMap({
  points,
  labels,
  locale,
  highlight,
  initialSelectedId = null,
  cooperative = true,
}: {
  points: ExplorerPoint[];
  labels: ExplorerLabels;
  locale: Locale;
  highlight: number | null;
  initialSelectedId?: number | null;
  cooperative?: boolean;
}) {
  const [selectedId, setSelectedId] = useState<number | null>(initialSelectedId);

  const selected = useMemo(
    () => (selectedId != null ? points.find((p) => p.id === selectedId) ?? null : null),
    [points, selectedId],
  );

  const siblings = useMemo(
    () => (selected ? points.filter((p) => p.beachId === selected.beachId) : []),
    [points, selected],
  );

  const initialCenter: [number, number] = useMemo(() => {
    if (initialSelectedId != null) {
      const target = points.find((p) => p.id === initialSelectedId);
      if (target) return [target.lng, target.lat];
    }
    return [-48.49, -27.6];
  }, [initialSelectedId, points]);

  const initialZoom = initialSelectedId != null ? 13 : 10;

  return (
    <div className="relative h-full overflow-hidden rounded-2xl border bg-muted">
      <Map theme="light" center={initialCenter} zoom={initialZoom} cooperativeGestures={cooperative}>
        <MapControls />
        {points.map((p) => (
          <MapMarker
            key={p.id}
            longitude={p.lng}
            latitude={p.lat}
            onClick={(e) => {
              e.stopPropagation();
              setSelectedId(p.id);
            }}
          >
            <MarkerContent>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setSelectedId(p.id);
                }}
                aria-label={`${p.beach} · ${labels.point} ${p.id} · ${labels.statusShort[p.condition]}`}
                className="cursor-pointer focus-visible:outline-none"
              >
                <Pin p={p} active={highlight === p.id || selectedId === p.id} />
              </button>
            </MarkerContent>
          </MapMarker>
        ))}
      </Map>

      {/* Compact Top-Left Legend */}
      <ul className="pointer-events-none absolute left-2.5 top-2.5 z-10 flex flex-wrap gap-2 rounded-xl bg-card/95 px-2.5 py-1.5 text-[11px] font-semibold shadow-sm backdrop-blur-sm">
        <li className="inline-flex items-center gap-1">
          <ShorelineBead condition="PROPRIA" size="xs" />
          {labels.statusShort.PROPRIA}
        </li>
        <li className="inline-flex items-center gap-1">
          <ShorelineBead condition="IMPROPRIA" size="xs" />
          {labels.statusShort.IMPROPRIA}
        </li>
        <li className="inline-flex items-center gap-1">
          <ShorelineBead condition="SUSPENSO" size="xs" />
          {labels.statusShort.SUSPENSO}
        </li>
      </ul>

      {/* Interactive Bottom Peek Card */}
      {selected && (
        <div
          role="dialog"
          aria-label={selected.beach}
          className="absolute inset-x-2.5 bottom-2.5 z-20 rounded-2xl border bg-card p-3.5 shadow-xl sm:left-auto sm:right-3 sm:w-96"
        >
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-1.5">
                <StatusBadge condition={selected.condition} label={labels.statusShort[selected.condition]} size="sm" />
                {selected.score != null && selected.condition === "PROPRIA" && (
                  <span className="font-display rounded-full bg-secondary px-2 py-0.5 text-xs text-secondary-foreground tabular-nums">
                    {selected.score}/100
                  </span>
                )}
              </div>
              <h3 className="mt-1.5 truncate text-base font-extrabold text-foreground">
                {selected.beach}
              </h3>
              <p className="truncate text-xs text-muted-foreground">
                {labels.point} {selected.id} · {labels.zones[selected.zone]}
                {selected.collectionLabel ? ` · ${selected.collectionLabel}` : ""}
              </p>
              {selected.reference && (
                <p className="mt-0.5 line-clamp-1 text-xs text-muted-foreground">{selected.reference}</p>
              )}
            </div>

            <button
              type="button"
              onClick={() => setSelectedId(null)}
              aria-label="Close"
              className="-mr-1 -mt-1 inline-flex size-11 shrink-0 items-center justify-center rounded-full text-muted-foreground hover:bg-accent hover:text-foreground"
            >
              <X className="size-4" aria-hidden="true" />
            </button>
          </div>

          {siblings.length > 1 && (
            <div className="mt-2 flex items-center gap-1.5 overflow-x-auto pb-0.5 no-scrollbar">
              {siblings.map((sib) => (
                <button
                  key={sib.id}
                  type="button"
                  onClick={() => setSelectedId(sib.id)}
                  className={cn(
                    "inline-flex min-h-8 shrink-0 items-center gap-1 rounded-full border px-2 text-xs font-semibold",
                    sib.id === selected.id ? "border-primary bg-secondary text-secondary-foreground" : "border-border bg-background",
                  )}
                >
                  <ShorelineBead condition={sib.condition} size="xs" />
                  <span>{sib.id}</span>
                </button>
              ))}
            </div>
          )}

          <div className="mt-3 flex items-center gap-2">
            <Link
              href={"/pontos/" + selected.id}
              locale={locale}
              className="inline-flex min-h-11 flex-1 items-center justify-center gap-1 rounded-xl bg-primary px-3 text-sm font-semibold text-primary-foreground tap-press"
            >
              {labels.details}
              <ChevronRight className="size-4" aria-hidden="true" />
            </Link>
            <a
              href={wazeUrl(selected.lat, selected.lng)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-11 items-center justify-center gap-1 rounded-xl border bg-secondary px-3 text-xs font-semibold text-secondary-foreground tap-press"
            >
              <Navigation className="size-3.5" aria-hidden="true" />
              Waze
            </a>
            <a
              href={gmapsUrl(selected.lat, selected.lng)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-11 items-center justify-center rounded-xl border bg-card px-3 text-xs font-semibold text-foreground tap-press"
            >
              Maps
            </a>
          </div>
        </div>
      )}
    </div>
  );
}
