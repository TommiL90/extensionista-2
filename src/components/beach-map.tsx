"use client";
import { ChevronRight, Navigation, Wind, X } from "lucide-react";
import { useEffect, useId, useMemo, useRef, useState, type KeyboardEvent } from "react";
import { Map, MapMarker, MarkerContent, useMap, type MapRef } from "@/components/ui/map";
import { distanceKm, formatDistance, type Coords } from "@/lib/geo";
import { fill } from "@/lib/format";
import { LocalizedMapControls, MapBoundary, MapStatus, mapLibreLocale } from "./map-support";
import { Link } from "@/i18n/navigation";
import { gmapsUrl, wazeUrl } from "@/lib/links";
import { cn } from "@/lib/utils";
import type { Locale } from "@/messages";
import type { ExplorerLabels, ExplorerPoint } from "./beach-explorer";
import { WindLayer } from "./wind-layer";
import { Conditions } from "./conditions";
import type { WindFlow } from "@/lib/conditions";
import { ShorelineBead, StatusBadge } from "./status-badge";

function Pin({ p, active }: { p: ExplorerPoint; active: boolean }) {
  const ring = active ? " scale-125 ring-4 ring-sun" : "";
  if (p.rank) {
    return (
      <span
        className={cn(
          "font-display flex size-8 items-center justify-center rounded-full border-[3px] border-sun bg-primary text-sm text-primary-foreground shadow transition-transform duration-200 ease-(--ease-out)",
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
          "flex size-6 items-center justify-center rounded-full border-[2.5px] border-white bg-propria-solid text-[11px] font-bold text-white shadow transition-transform duration-200 ease-(--ease-out) dark:text-background",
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
          "flex size-5 rotate-45 items-center justify-center border-[2.5px] border-white bg-impropria-solid shadow transition-transform duration-200 ease-(--ease-out)",
          ring,
        )}
        aria-hidden="true"
      >
        <span className="-rotate-45 text-[10px] font-bold text-white dark:text-background">✕</span>
      </span>
    );
  }
  return (
    <span
      className={cn(
        "block size-5 rounded-full border-[2.5px] border-dashed border-stale-foreground bg-white shadow transition-transform duration-200 ease-(--ease-out)",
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
  userLocation = null,
  onLocate,
  onShowList,
  windFlow,
}: {
  points: ExplorerPoint[];
  labels: ExplorerLabels;
  locale: Locale;
  highlight: number | null;
  initialSelectedId?: number | null;
  cooperative?: boolean;
  userLocation?: Coords | null;
  onLocate?: (coords: Coords) => void;
  onShowList?: () => void;
  windFlow?: WindFlow[];
}) {
  const [selectedId, setSelectedId] = useState<number | null>(initialSelectedId);
  const [lastSelectedId, setLastSelectedId] = useState<number | null>(initialSelectedId);
  const selectPoint = (id: number | null) => {
    setSelectedId(id);
    if (id != null) setLastSelectedId(id);
  };
  const [attempt, setAttempt] = useState(0);
  const [showWind, setShowWind] = useState(true);
  const [activeMarker, setActiveMarker] = useState<number | null>(initialSelectedId);
  const rootRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<MapRef>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const helpId = useId();
  const ux = labels.ux;

  const selected = useMemo(
    () => (selectedId != null ? points.find((p) => p.id === selectedId) ?? null : null),
    [points, selectedId],
  );
  const displayed = useMemo(
    () => selected ?? (lastSelectedId != null ? points.find((p) => p.id === lastSelectedId) ?? null : null),
    [points, selected, lastSelectedId],
  );

  const siblings = useMemo(
    () => (displayed ? points.filter((p) => p.beachId === displayed.beachId) : []),
    [points, displayed],
  );

  const initialCenter: [number, number] = useMemo(() => {
    if (initialSelectedId != null) {
      const target = points.find((p) => p.id === initialSelectedId);
      if (target) return [target.lng, target.lat];
    }
    return [-48.49, -27.6];
  }, [initialSelectedId, points]);

  const initialZoom = initialSelectedId != null ? 13 : 10;
  const tabMarker =
    activeMarker != null && points.some((p) => p.id === activeMarker) ? activeMarker : points[0]?.id ?? null;

  const focusMarker = (id: number) => {
    setActiveMarker(id);
    rootRef.current?.querySelector<HTMLButtonElement>('[data-marker="' + id + '"]')?.focus({ preventScroll: true });
  };

  const open = !!selected;
  useEffect(() => {
    if (!open) return;
    closeRef.current?.focus({ preventScroll: true });
    closeRef.current?.closest("[data-selected-card]")?.scrollIntoView({ block: "nearest" });
  }, [open]);

  const closeCard = () => {
    if (!selected) return;
    selectPoint(null);
    focusMarker(selected.id);
  };

  const onMarkerKey = (e: KeyboardEvent<HTMLButtonElement>, id: number) => {
    const index = points.findIndex((p) => p.id === id);
    let next = -1;
    if (e.key === "ArrowRight" || e.key === "ArrowDown") next = (index + 1) % points.length;
    else if (e.key === "ArrowLeft" || e.key === "ArrowUp") next = (index - 1 + points.length) % points.length;
    else if (e.key === "Home") next = 0;
    else if (e.key === "End") next = points.length - 1;
    if (next >= 0) {
      e.preventDefault();
      e.stopPropagation();
      focusMarker(points[next].id);
    }
  };

  const retry = () => setAttempt((a) => a + 1);
  const actionClass = "inline-flex min-h-11 items-center rounded-lg border bg-background px-3 text-sm font-semibold hover:bg-accent";
  const action = onShowList ? (
    <button type="button" onClick={onShowList} className={actionClass}>{ux.mapList}</button>
  ) : (
    <Link href="/praias" locale={locale} className={actionClass}>{ux.mapList}</Link>
  );

  return (
    <div
      ref={rootRef}
      data-beach-map
      className="relative h-full overflow-clip rounded-2xl border bg-muted"
      onKeyDown={(event) => {
        if (event.key === "Escape" && selected) {
          event.preventDefault();
          closeCard();
        }
      }}
      onFocusCapture={(event) => {
        if (selected && !event.target.closest("[data-selected-card]")) selectPoint(null);
      }}
    >
      <p id={helpId} className="sr-only">{ux.mapKeyboard}</p>
      <MapBoundary key={attempt} ux={ux} action={action} onRetry={retry}>
      <Map ref={mapRef} theme="light" center={initialCenter} zoom={initialZoom} cooperativeGestures={cooperative} locale={mapLibreLocale(ux)}>
        <LocalizedMapControls ux={ux} onLocate={onLocate ?? (() => {})} />
        <MapStatus ux={ux} action={action} onRetry={retry} />
        {windFlow && <WindLayer flow={windFlow} enabled={showWind} />}
        <UserMarker location={userLocation} label={ux.mapLocate} />
        {points.map((p) => (
          <MapMarker
            key={p.id}
            longitude={p.lng}
            latitude={p.lat}
            onClick={(e) => {
              e.stopPropagation();
              selectPoint(p.id);
            }}
          >
            <MarkerContent>
              <button
                type="button"
                data-marker={p.id}
                tabIndex={p.id === tabMarker ? 0 : -1}
                aria-describedby={helpId}
                aria-pressed={selectedId === p.id}
                onFocus={(event) => {
                  setActiveMarker(p.id);
                  if (!event.currentTarget.matches(":focus-visible")) return;
                  // As setas percorrem inclusive pontos fora da área visível com zoom.
                  mapRef.current?.jumpTo({ center: [p.lng, p.lat] });
                  const marker = event.currentTarget;
                  requestAnimationFrame(() => {
                    if (marker === document.activeElement) marker.scrollIntoView({ block: "nearest" });
                  });
                }}
                onKeyDown={(e) => onMarkerKey(e, p.id)}
                onClick={(e) => {
                  e.stopPropagation();
                  selectPoint(p.id);
                }}
                aria-label={[
                  p.rank && fill(labels.ranking.overall, { n: p.rank }),
                  p.beach, labels.point + " " + p.id, labels.statusShort[p.condition],
                ].filter(Boolean).join(" · ")}
                className="flex size-11 scroll-my-20 cursor-pointer items-center justify-center rounded-full"
              >
                <Pin p={p} active={highlight === p.id || selectedId === p.id} />
              </button>
            </MarkerContent>
          </MapMarker>
        ))}
      </Map>
      </MapBoundary>

      {/* Compact Top-Left Legend */}
      <ul className="pointer-events-none absolute left-2.5 right-16 top-2.5 z-[15] flex w-fit flex-wrap gap-2 rounded-xl bg-card/95 px-2.5 py-1.5 text-[11px] font-semibold shadow-sm backdrop-blur-sm">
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

      {windFlow && windFlow.length > 0 && labels.tourist && !selected && (
        <button
          type="button"
          aria-pressed={showWind}
          onClick={() => setShowWind((v) => !v)}
          className="absolute bottom-14 left-2.5 z-[15] inline-flex min-h-11 items-center gap-2 rounded-xl bg-card/95 px-3 text-xs font-semibold text-foreground shadow-sm"
        >
          <Wind className="size-4 text-primary" aria-hidden="true" />
          {labels.tourist.mapToggle}
          <span aria-hidden="true" className={cn("inline-flex size-4 items-center justify-center rounded border", showWind ? "border-primary bg-primary text-primary-foreground" : "border-border")}>{showWind ? "✓" : ""}</span>
        </button>
      )}

      {/* Interactive Bottom Peek Card */}
      {displayed && (
        <div
          role="region"
          data-selected-card
          data-state={open ? "open" : "closed"}
          inert={!open || undefined}
          aria-label={displayed.beach}
          className="map-peek-card absolute inset-x-2.5 bottom-2.5 z-20 max-h-[min(calc(100%-1.25rem),calc(100dvh-10rem))] scroll-my-20 overflow-y-auto rounded-2xl border bg-card p-3 shadow-xl sm:left-auto sm:right-3 sm:w-96"
        >
          <div key={displayed.id} className="lens-enter">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-1.5">
                <StatusBadge condition={displayed.condition} label={labels.statusShort[displayed.condition]} size="sm" />
                {displayed.score != null && displayed.condition === "PROPRIA" && (
                  <span className="font-display rounded-full bg-secondary px-2 py-0.5 text-xs text-secondary-foreground tabular-nums">
                    {labels.ranking.comfort} {displayed.score}/100
                  </span>
                )}
              </div>
              <h2 className="mt-1 text-base font-extrabold leading-snug break-words text-foreground">
                {displayed.beach}
              </h2>
              <p className="break-words text-xs text-muted-foreground">
                {labels.point} {displayed.id} · {labels.zones[displayed.zone]}
                {" · " + labels.collection + ": " + (displayed.collectionLabel ?? labels.notAvailable)}
              </p>
              {displayed.coverage && <p className="mt-1 text-xs font-semibold">{displayed.coverage}</p>}
              {displayed.reference && (
                <p className="mt-0.5 break-words text-xs text-muted-foreground">{displayed.reference}</p>
              )}
              {userLocation && <p className="mt-0.5 text-xs font-semibold text-foreground">{fill(ux.distance, { d: formatDistance(distanceKm(userLocation, displayed), locale) })}</p>}
            </div>

            <button
              type="button"
              ref={closeRef}
              onClick={closeCard}
              aria-label={ux.close}
              className="-mr-1 -mt-1 inline-flex size-11 shrink-0 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-accent hover:text-foreground tap-press"
            >
              <X className="size-4" aria-hidden="true" />
            </button>
          </div>

          {displayed.conditions && <div className="mt-3 text-foreground"><Conditions c={displayed.conditions} /></div>}

          {siblings.length > 1 && (
            <div className="mt-2 flex items-center gap-1.5 overflow-x-auto pb-0.5 no-scrollbar">
              {siblings.map((sib) => (
                <button
                  key={sib.id}
                  type="button"
                  aria-pressed={sib.id === displayed.id}
                  aria-label={labels.point + " " + sib.id + " · " + labels.statusShort[sib.condition]}
                  onClick={() => selectPoint(sib.id)}
                  className={cn(
                    "inline-flex min-h-11 min-w-11 shrink-0 justify-center items-center gap-1 rounded-full border px-2 text-xs font-semibold transition-colors tap-press",
                    sib.id === displayed.id ? "border-primary bg-secondary text-secondary-foreground" : "border-border bg-background",
                  )}
                >
                  <ShorelineBead condition={sib.condition} size="xs" />
                  <span>{sib.id}</span>
                </button>
              ))}
            </div>
          )}

          <div className="mt-3 flex flex-wrap items-center gap-2">
            <Link
              href={"/pontos/" + displayed.id}
              locale={locale}
              className="inline-flex min-h-11 flex-1 items-center justify-center gap-1 rounded-xl bg-primary px-3 text-sm font-semibold text-primary-foreground tap-press"
            >
              {labels.details}
              <ChevronRight className="size-4" aria-hidden="true" />
            </Link>
            <a
              href={wazeUrl(displayed.lat, displayed.lng)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-11 items-center justify-center gap-1 rounded-xl border bg-secondary px-3 text-xs font-semibold text-secondary-foreground tap-press"
            >
              <Navigation className="size-3.5" aria-hidden="true" />
              Waze
            </a>
            <a
              href={gmapsUrl(displayed.lat, displayed.lng)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-11 items-center justify-center rounded-xl border bg-card px-3 text-xs font-semibold text-foreground tap-press"
            >
              Maps
            </a>
          </div>
          </div>
        </div>
      )}
    </div>
  );
}

function UserMarker({ location, label }: { location: Coords | null; label: string }) {
  const { map } = useMap();
  useEffect(() => {
    if (!map || !location) return;
    map.easeTo({ center: [location.lng, location.lat], zoom: Math.max(map.getZoom(), 11), duration: 600 });
  }, [map, location]);
  if (!location) return null;
  return (
    <MapMarker longitude={location.lng} latitude={location.lat}>
      <MarkerContent>
        <span role="img" aria-label={label} className="block size-5 rounded-full border-4 border-background bg-primary shadow-md ring-2 ring-primary" />
      </MarkerContent>
    </MapMarker>
  );
}
