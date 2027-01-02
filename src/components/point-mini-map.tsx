"use client";
import { MapPin, Wind } from "lucide-react";
import { WindLayer } from "./wind-layer";
import { useState } from "react";
import { Map, MapMarker, MarkerContent } from "@/components/ui/map";
import { LocalizedMapControls, MapBoundary, MapStatus, mapLibreLocale } from "./map-support";
import { Link } from "@/i18n/navigation";
import type { Condition } from "@/lib/types";
import type { WindFlow } from "@/lib/conditions";
import { cn } from "@/lib/utils";
import type { Locale, Messages } from "@/messages";

export interface PointMiniMapMarker {
  id: number;
  beach: string;
  lat: number;
  lng: number;
  condition: Condition;
  reference: string;
}

function StreetPin({
  condition,
  active,
}: {
  condition: Condition;
  active: boolean;
}) {
  if (condition === "IMPROPRIA") {
    return (
      <span
        className={cn(
          "flex rotate-45 items-center justify-center border-[2.5px] border-white bg-impropria-solid shadow-md transition-transform",
          active ? "size-7 ring-4 ring-sun" : "size-4 opacity-85",
        )}
        aria-hidden="true"
      >
        <span className={cn("-rotate-45 font-bold text-white dark:text-background", active ? "text-xs" : "text-[9px]")}>✕</span>
      </span>
    );
  }
  if (condition === "SUSPENSO") {
    return (
      <span
        className={cn(
          "block rounded-full border-[2.5px] border-dashed border-stale-foreground bg-white shadow-md",
          active ? "size-7 ring-4 ring-sun" : "size-4 opacity-85",
        )}
        aria-hidden="true"
      />
    );
  }
  return (
    <span
      className={cn(
        "flex items-center justify-center rounded-full border-[2.5px] border-white bg-propria-solid font-bold text-white shadow-md dark:text-background",
        active ? "size-8 ring-4 ring-sun text-xs" : "size-5 text-[10px] opacity-85",
      )}
      aria-hidden="true"
    >
      ✓
    </span>
  );
}

export function PointMiniMap({
  point,
  windFlow,
  siblings,
  locale,
  labels,
}: {
  point: PointMiniMapMarker;
  siblings: PointMiniMapMarker[];
  windFlow?: WindFlow[];
  locale: Locale;
  labels: {
    openFullMap: string;
    point: string;
    statusShort: Record<Condition, string>;
    ux: Messages["ux"];
    mapToggle: string;
  };
}) {
  const allMarkers = [point, ...siblings.filter((s) => s.id !== point.id)];
  const [attempt, setAttempt] = useState(0);
  const retry = () => setAttempt((a) => a + 1);
  const [showWind, setShowWind] = useState(true);

  return (
    <div className="relative aspect-square max-h-72 w-full overflow-hidden rounded-2xl border bg-muted">
      <MapBoundary key={attempt} ux={labels.ux} onRetry={retry}>
      <Map theme="light" center={[point.lng, point.lat]} zoom={14} cooperativeGestures locale={mapLibreLocale(labels.ux)}>
        <LocalizedMapControls ux={labels.ux} />
        {windFlow && <WindLayer flow={windFlow} enabled={showWind} />}
        <MapStatus ux={labels.ux} onRetry={retry} />
        {allMarkers.map((m) => {
          const isCurrent = m.id === point.id;
          const aria = `${m.beach} · ${labels.point} ${m.id} · ${labels.statusShort[m.condition]}`;
          return (
            <MapMarker key={m.id} longitude={m.lng} latitude={m.lat}>
              <MarkerContent>
                {isCurrent ? (
                  <span role="img" aria-label={aria} className="flex size-11 items-center justify-center">
                    <StreetPin condition={m.condition} active />
                  </span>
                ) : (
                  <Link
                    href={"/pontos/" + m.id}
                    locale={locale}
                    aria-label={aria}
                    className="flex size-11 items-center justify-center rounded-full"
                  >
                    <StreetPin condition={m.condition} active={false} />
                  </Link>
                )}
              </MarkerContent>
            </MapMarker>
          );
        })}
      </Map>
      </MapBoundary>

      <Link
        href={`/praias?view=map&point=${point.id}`}
        locale={locale}
        className="absolute left-2.5 top-2.5 z-10 inline-flex min-h-11 items-center gap-1.5 rounded-full border bg-card/95 px-3 text-xs font-bold text-foreground shadow-sm backdrop-blur-sm hover:bg-accent"
      >
        <MapPin className="size-3.5 text-primary" aria-hidden="true" />
        {labels.openFullMap}
      </Link>

      {windFlow && windFlow.length > 0 && (
        <button
          type="button"
          aria-pressed={showWind}
          onClick={() => setShowWind((v) => !v)}
          className="absolute bottom-10 left-2.5 z-[15] inline-flex min-h-11 items-center gap-2 rounded-xl bg-card/95 px-3 text-xs font-semibold text-foreground shadow-sm"
        >
          <Wind className="size-4 text-primary" aria-hidden="true" />
          {labels.mapToggle}
          <span aria-hidden="true" className={cn("inline-flex size-4 items-center justify-center rounded border", showWind ? "border-primary bg-primary text-primary-foreground" : "border-border")}>{showWind ? "✓" : ""}</span>
        </button>
      )}
    </div>
  );
}
