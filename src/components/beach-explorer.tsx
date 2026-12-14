"use client";
import { ChevronDown, ChevronRight, List, Map as MapIcon, Search, X } from "lucide-react";
import dynamic from "next/dynamic";
import { useSearchParams } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "@/i18n/navigation";
import type { Condition, Zone } from "@/lib/types";
import { cn } from "@/lib/utils";
import type { Locale } from "@/messages";
import type { SportKey } from "@/server/marine";
import type { ScoreBreakdown } from "@/server/score";
import { IslandMiniMap } from "./island-mini-map";
import { ShorelineBead, StatusBadge } from "./status-badge";

export interface ExplorerPoint {
  id: number;
  beachId: string;
  beach: string;
  reference: string;
  zone: Zone;
  lat: number;
  lng: number;
  condition: Condition;
  collection: string | null;
  collectionLabel?: string | null;
  eColiRaw?: string | number | null;
  score: number | null;
  breakdown?: ScoreBreakdown | null;
  rank: number | null;
  gustWarning?: boolean;
  tempMax?: number | null;
  windMean?: number | null;
  gustMax?: number | null;
  precipProb?: number | null;
  waveMax?: number | null;
  sports?: SportKey[];
}

export interface ExplorerLabels {
  list: string;
  map: string;
  all: string;
  zones: Record<Zone, string>;
  status: Record<Condition, string>;
  statusShort: Record<Condition, string>;
  point: string;
  score: string;
  collection: string;
  details: string;
  waze: string;
  gmaps: string;
  directions: string;
  searchPlaceholder: string;
  searchClear: string;
  onlySuitable: string;
  onlyUnsuitable: string;
  clearFilters: string;
  noResults: string;
  sortLabel: string;
  sortScore: string;
  sortName: string;
  sortWind: string;
  suitableRatio: string;
  beachesPointsCount: string;
  bestStretch: string;
  showAllPoints: string;
  hidePoints: string;
  sports: Record<SportKey, string>;
  wind: string;
  waves: string;
  mapPinAria: string;
}

type SortKey = "score" | "name" | "wind";

const BeachMap = dynamic(() => import("./beach-map").then((m) => m.BeachMap), {
  ssr: false,
  loading: () => <div className="h-full w-full animate-pulse rounded-2xl bg-muted" />,
});

function normalizeSearch(s: string): string {
  return s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();
}

function fmtTpl(tpl: string, vars: Record<string, string | number>): string {
  return tpl.replace(/\{(\w+)\}/g, (_, k) => String(vars[k] ?? ""));
}

const displayDate = (p: ExplorerPoint) => p.collectionLabel ?? p.collection?.split("-").reverse().join("/") ?? null;

export function BeachExplorer({
  points,
  labels,
  locale,
  defaultView = "list",
  desktopSplit = true,
}: {
  points: ExplorerPoint[];
  labels: ExplorerLabels;
  locale: Locale;
  defaultView?: "list" | "map";
  desktopSplit?: boolean;
}) {
  const searchParams = useSearchParams();
  const searchInputRef = useRef<HTMLInputElement>(null);

  const initialView = searchParams.get("view") === "map" ? "map" : defaultView;
  const initialZone = (["norte", "leste", "sul", "centro"].includes(searchParams.get("zone") ?? "")
    ? searchParams.get("zone")
    : "all") as Zone | "all";
  const initialStatus = (["PROPRIA", "IMPROPRIA", "SUSPENSO"].includes(searchParams.get("status") ?? "")
    ? searchParams.get("status")
    : "all") as Condition | "all";
  const initialSport = (["surf", "kite", "sup"].includes(searchParams.get("sport") ?? "")
    ? searchParams.get("sport")
    : "all") as SportKey | "all";
  const initialQ = searchParams.get("q") ?? "";
  const pointParam = Number(searchParams.get("point"));
  const initialPoint = Number.isFinite(pointParam) && pointParam > 0 ? pointParam : null;

  const [view, setView] = useState<"list" | "map">(initialView);
  const [zone, setZone] = useState<Zone | "all">(initialZone);
  const [statusFilter, setStatusFilter] = useState<Condition | "all">(initialStatus);
  const [sport, setSport] = useState<SportKey | "all">(initialSport);
  const [query, setQuery] = useState<string>(initialQ);
  const [sort, setSort] = useState<SortKey>("score");
  const [hover, setHover] = useState<number | null>(initialPoint);
  const [mapFocusPoint, setMapFocusPoint] = useState<number | null>(initialPoint);

  useEffect(() => {
    if (searchParams.get("focus") === "search") {
      searchInputRef.current?.focus();
    }
  }, [searchParams]);

  useEffect(() => {
    const params = new URLSearchParams();
    if (view !== "list") params.set("view", view);
    if (zone !== "all") params.set("zone", zone);
    if (statusFilter !== "all") params.set("status", statusFilter);
    if (sport !== "all") params.set("sport", sport);
    if (query.trim()) params.set("q", query.trim());
    if (mapFocusPoint != null && view === "map") params.set("point", String(mapFocusPoint));
    const qs = params.toString();
    const nextUrl = window.location.pathname + (qs ? "?" + qs : "");
    window.history.replaceState(null, "", nextUrl);
  }, [view, zone, statusFilter, sport, query, mapFocusPoint]);

  const normalizedQ = useMemo(() => normalizeSearch(query), [query]);

  const filtered = useMemo(() => {
    return points.filter((p) => {
      if (zone !== "all" && p.zone !== zone) return false;
      if (statusFilter !== "all" && p.condition !== statusFilter) return false;
      if (sport !== "all" && !(p.sports ?? []).includes(sport)) return false;
      if (normalizedQ) {
        const hay = normalizeSearch(`${p.beach} ${p.reference} ${labels.zones[p.zone]} ${p.id}`);
        if (!hay.includes(normalizedQ)) return false;
      }
      return true;
    });
  }, [points, zone, statusFilter, sport, normalizedQ, labels.zones]);

  const groupedBeaches = useMemo(() => {
    const map = new Map<string, ExplorerPoint[]>();
    for (const p of filtered) {
      const list = map.get(p.beachId);
      if (list) list.push(p);
      else map.set(p.beachId, [p]);
    }
    const groups = [...map.entries()].map(([beachId, pts]) => {
      const sortedPts = [...pts].sort((a, b) => {
        if (sort === "wind") return (a.windMean ?? 999) - (b.windMean ?? 999) || a.id - b.id;
        return (b.score ?? -1) - (a.score ?? -1) || a.id - b.id;
      });
      const cleanPts = sortedPts.filter((p) => p.condition === "PROPRIA");
      const bestClean = cleanPts[0] ?? null;
      const topScore = bestClean?.score ?? -1;
      const minWind = Math.min(...sortedPts.map((p) => p.windMean ?? 999));
      const matchedReference = normalizedQ
        ? sortedPts.some((p) => normalizeSearch(p.reference).includes(normalizedQ))
        : false;
      return {
        beachId,
        beach: sortedPts[0].beach,
        zone: sortedPts[0].zone,
        points: sortedPts,
        cleanCount: cleanPts.length,
        bestClean,
        topScore,
        minWind,
        matchedReference,
      };
    });

    groups.sort((a, b) => {
      if (sort === "name") return a.beach.localeCompare(b.beach);
      if (sort === "wind") return a.minWind - b.minWind || b.topScore - a.topScore;
      return b.topScore - a.topScore || b.cleanCount - a.cleanCount || a.beach.localeCompare(b.beach);
    });
    return groups;
  }, [filtered, sort, normalizedQ]);

  const hasActiveFilters = zone !== "all" || statusFilter !== "all" || sport !== "all" || query.trim().length > 0;

  const clearAll = () => {
    setZone("all");
    setStatusFilter("all");
    setSport("all");
    setQuery("");
  };

  const openPointOnMap = (pointId: number) => {
    setMapFocusPoint(pointId);
    setHover(pointId);
    setView("map");
  };

  const chip = (active: boolean) =>
    cn(
      "inline-flex min-h-11 shrink-0 items-center gap-1.5 rounded-full border px-3.5 text-sm font-semibold whitespace-nowrap transition-colors tap-press",
      active ? "border-primary bg-primary text-primary-foreground" : "border-border bg-card text-foreground hover:bg-accent",
    );

  const zonesList: Zone[] = ["norte", "leste", "sul", "centro"];
  const sportsList: SportKey[] = ["surf", "kite", "sup"];

  return (
    <div className="min-w-0 space-y-3">
      {/* Sticky Search, Mode Switch & Filter Dock */}
      <div className="sticky top-14 z-20 -mx-4 border-b bg-background/95 px-4 py-2.5 backdrop-blur-md lg:top-16">
        <div className="mx-auto max-w-6xl space-y-2">
          {/* Search + Inline Segmented Lista/Mapa Switch */}
          <div className="flex items-center gap-2">
            <div className="flex min-h-11 min-w-0 flex-1 items-center gap-2 rounded-xl bg-surface-inset px-3">
              <Search className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
              <input
                ref={searchInputRef}
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={labels.searchPlaceholder}
                aria-label={labels.searchPlaceholder}
                className="min-h-11 w-full min-w-0 bg-transparent text-sm text-foreground placeholder:text-muted-foreground focus:outline-none"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery("")}
                  aria-label={labels.searchClear}
                  className="-mr-1 inline-flex size-10 shrink-0 items-center justify-center rounded-full text-muted-foreground hover:bg-card hover:text-foreground"
                >
                  <X className="size-4" aria-hidden="true" />
                </button>
              )}
            </div>

            {desktopSplit && (
              <div
                className="inline-flex shrink-0 rounded-xl bg-surface-inset p-1 lg:hidden"
                role="group"
                aria-label={`${labels.list} / ${labels.map}`}
              >
                <button
                  type="button"
                  aria-pressed={view === "list"}
                  onClick={() => setView("list")}
                  className={cn(
                    "inline-flex min-h-9 items-center gap-1 rounded-lg px-2.5 text-xs font-bold transition-colors",
                    view === "list" ? "bg-card text-foreground shadow-sm" : "text-muted-foreground",
                  )}
                >
                  <List className="size-3.5" aria-hidden="true" />
                  {labels.list}
                </button>
                <button
                  type="button"
                  aria-pressed={view === "map"}
                  onClick={() => setView("map")}
                  className={cn(
                    "inline-flex min-h-9 items-center gap-1 rounded-lg px-2.5 text-xs font-bold transition-colors",
                    view === "map" ? "bg-card text-foreground shadow-sm" : "text-muted-foreground",
                  )}
                >
                  <MapIcon className="size-3.5" aria-hidden="true" />
                  {labels.map}
                </button>
              </div>
            )}
          </div>

          {/* Single-Row Horizontal Filter Chips */}
          <div className="-mx-4 flex items-center gap-1.5 overflow-x-auto px-4 no-scrollbar" role="group" aria-label="Filters">
            {hasActiveFilters && (
              <button
                type="button"
                onClick={clearAll}
                className="inline-flex min-h-11 shrink-0 items-center gap-1 rounded-full border border-border bg-muted px-3 text-xs font-bold text-foreground tap-press"
              >
                <X className="size-3.5" aria-hidden="true" />
                {labels.clearFilters}
              </button>
            )}
            <button
              type="button"
              aria-pressed={statusFilter === "PROPRIA"}
              onClick={() => setStatusFilter(statusFilter === "PROPRIA" ? "all" : "PROPRIA")}
              className={chip(statusFilter === "PROPRIA")}
            >
              <ShorelineBead condition="PROPRIA" size="xs" />
              {labels.onlySuitable}
            </button>

            {sportsList.map((sp) => (
              <button
                key={sp}
                type="button"
                aria-pressed={sport === sp}
                onClick={() => setSport(sport === sp ? "all" : sp)}
                className={chip(sport === sp)}
              >
                {labels.sports[sp].split("/")[0]}
              </button>
            ))}

            <span className="mx-0.5 h-5 w-px shrink-0 bg-border" aria-hidden="true" />

            {zonesList.map((z) => (
              <button
                key={z}
                type="button"
                aria-pressed={zone === z}
                onClick={() => setZone(zone === z ? "all" : z)}
                className={chip(zone === z)}
              >
                {labels.zones[z]}
              </button>
            ))}

            <button
              type="button"
              aria-pressed={statusFilter === "IMPROPRIA"}
              onClick={() => setStatusFilter(statusFilter === "IMPROPRIA" ? "all" : "IMPROPRIA")}
              className={chip(statusFilter === "IMPROPRIA")}
            >
              <ShorelineBead condition="IMPROPRIA" size="xs" />
              {labels.onlyUnsuitable}
            </button>
            <button
              type="button"
              aria-pressed={statusFilter === "SUSPENSO"}
              onClick={() => setStatusFilter(statusFilter === "SUSPENSO" ? "all" : "SUSPENSO")}
              className={chip(statusFilter === "SUSPENSO")}
            >
              <ShorelineBead condition="SUSPENSO" size="xs" />
              {labels.statusShort.SUSPENSO}
            </button>
          </div>

          {/* Count & Sort Sub-Bar */}
          <div className="flex items-center justify-between gap-2 text-xs text-muted-foreground">
            <span className="font-semibold tabular-nums">
              {fmtTpl(labels.beachesPointsCount, { b: groupedBeaches.length, n: filtered.length })}
            </span>
            <label className="inline-flex items-center gap-1.5">
              <span className="sr-only">{labels.sortLabel}</span>
              <select
                aria-label={labels.sortLabel}
                value={sort}
                onChange={(e) => setSort(e.target.value as SortKey)}
                className="min-h-9 rounded-lg border border-border bg-card px-2 text-xs font-semibold text-foreground"
              >
                <option value="score">{labels.sortScore}</option>
                <option value="name">{labels.sortName}</option>
                <option value="wind">{labels.sortWind}</option>
              </select>
            </label>
          </div>
        </div>
      </div>

      {/* Main Split Container */}
      <div className={cn("min-w-0", desktopSplit && "lg:grid lg:grid-cols-[440px_minmax(0,1fr)] lg:gap-6")}>
        {/* List View */}
        <div className={cn("min-w-0", view === "list" ? "block" : "hidden", desktopSplit && "lg:block")}>
          {groupedBeaches.length === 0 ? (
            <div className="rounded-2xl bg-card p-6 text-center card-elevated space-y-3">
              <p className="font-semibold text-foreground">{labels.noResults}</p>
              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={clearAll}
                  className="inline-flex min-h-11 items-center rounded-full bg-primary px-5 text-sm font-semibold text-primary-foreground tap-press"
                >
                  {labels.clearFilters}
                </button>
              )}
            </div>
          ) : (
            <ul className="space-y-3">
              {groupedBeaches.map((g) => {
                // Single-Point Beach Card with Mini-Map Square
                if (g.points.length === 1) {
                  const p = g.points[0];
                  return (
                    <li
                      key={p.id}
                      onMouseEnter={() => setHover(p.id)}
                      onMouseLeave={() => setHover(null)}
                      className={cn(
                        "group relative flex min-w-0 items-center gap-3 rounded-2xl bg-card p-3 card-elevated tap-press",
                        hover === p.id && "ring-2 ring-primary/40",
                      )}
                    >
                      <button
                        type="button"
                        onClick={() => openPointOnMap(p.id)}
                        aria-label={labels.mapPinAria.replace("{beach}", p.beach)}
                        className="relative z-10 shrink-0 rounded-xl transition-transform hover:scale-[1.03]"
                      >
                        <IslandMiniMap
                          label={labels.mapPinAria.replace("{beach}", p.beach)}
                          pins={[{ id: p.id, lat: p.lat, lng: p.lng, condition: p.condition, primary: true }]}
                          className="size-16"
                        />
                      </button>

                      <div className="min-w-0 flex-1 space-y-1">
                        <div className="flex items-baseline gap-1.5">
                          <Link
                            href={"/pontos/" + p.id}
                            locale={locale}
                            className="truncate text-base font-bold text-foreground after:absolute after:inset-0 focus-visible:outline-none"
                          >
                            {p.beach}
                          </Link>
                          <span className="shrink-0 text-xs text-muted-foreground">{labels.zones[p.zone]}</span>
                        </div>
                        <p className="truncate text-xs text-muted-foreground">
                          {labels.point} {p.id}
                          {p.reference ? ` · ${p.reference}` : ""}
                        </p>
                        <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground tabular-nums">
                          <StatusBadge condition={p.condition} label={labels.statusShort[p.condition]} size="sm" />
                          {p.tempMax != null && <span>{p.tempMax}°</span>}
                          {p.windMean != null && <span>{p.windMean} km/h</span>}
                          {p.waveMax != null && <span>{p.waveMax}m</span>}
                          {p.collection && <span>· {displayDate(p)}</span>}
                        </div>
                      </div>
                      <div className="flex shrink-0 items-center gap-1">
                        {p.condition === "PROPRIA" && p.score != null ? (
                          <span className="font-display text-xl tabular-nums text-foreground">{p.score}</span>
                        ) : (
                          <span className="text-sm font-semibold text-muted-foreground">—</span>
                        )}
                        <ChevronRight className="size-4 text-muted-foreground" aria-hidden="true" />
                      </div>
                    </li>
                  );
                }

                // Multi-Point Beach Group Card with Mini-Map Square + Shoreline Beadline
                const autoOpen = g.matchedReference || statusFilter === "IMPROPRIA" || statusFilter === "SUSPENSO";
                const focusPin = g.bestClean ?? g.points[0];
                return (
                  <li key={g.beachId} className="min-w-0 overflow-hidden rounded-2xl bg-card card-elevated">
                    <div className="space-y-2.5 p-3.5">
                      <div className="flex items-start gap-3">
                        <button
                          type="button"
                          onClick={() => openPointOnMap(focusPin.id)}
                          aria-label={labels.mapPinAria.replace("{beach}", g.beach)}
                          className="shrink-0 rounded-xl transition-transform hover:scale-[1.03]"
                        >
                          <IslandMiniMap
                            label={labels.mapPinAria.replace("{beach}", g.beach)}
                            pins={g.points.map((pt) => ({
                              id: pt.id,
                              lat: pt.lat,
                              lng: pt.lng,
                              condition: pt.condition,
                              primary: pt.id === focusPin.id,
                            }))}
                            className="size-16"
                          />
                        </button>

                        <div className="min-w-0 flex-1 space-y-1.5">
                          <div className="flex items-start justify-between gap-2">
                            <div className="min-w-0">
                              <h2 className="truncate text-base font-extrabold text-foreground">{g.beach}</h2>
                              <p className="text-xs text-muted-foreground">{labels.zones[g.zone]}</p>
                            </div>
                            <span
                              className={cn(
                                "shrink-0 rounded-full px-2.5 py-0.5 text-xs font-bold tabular-nums",
                                g.cleanCount > 0 ? "bg-propria text-propria-foreground" : "bg-impropria text-impropria-foreground",
                              )}
                            >
                              {fmtTpl(labels.suitableRatio, { p: g.cleanCount, n: g.points.length })}
                            </span>
                          </div>

                          {/* Signature Shoreline Beadline */}
                          <div className="flex flex-wrap items-center gap-1.5" aria-hidden="true">
                            {g.points.map((pt) => (
                              <ShorelineBead key={pt.id} condition={pt.condition} size="sm" />
                            ))}
                          </div>
                        </div>
                      </div>

                      {/* Best Clean Stretch Direct Link (flat tonal row, no nested border box) */}
                      {g.bestClean && (
                        <Link
                          href={"/pontos/" + g.bestClean.id}
                          locale={locale}
                          className="flex items-center justify-between gap-2 rounded-xl bg-secondary/60 px-3 py-2 text-xs font-semibold text-secondary-foreground hover:bg-accent tap-press"
                        >
                          <span className="min-w-0 truncate">
                            {labels.bestStretch}: {labels.point} {g.bestClean.id}
                            {g.bestClean.reference ? ` · ${g.bestClean.reference}` : ""}
                          </span>
                          <span className="inline-flex shrink-0 items-center gap-1 font-bold">
                            {g.bestClean.score != null && <span className="font-display text-sm tabular-nums">{g.bestClean.score}</span>}
                            <ChevronRight className="size-3.5" aria-hidden="true" />
                          </span>
                        </Link>
                      )}
                    </div>

                    {/* Expandable Points List */}
                    <details open={autoOpen} className="group border-t border-border/60 bg-background/40">
                      <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between px-3.5 text-xs font-bold text-primary hover:bg-accent/40">
                        <span>{fmtTpl(labels.showAllPoints, { n: g.points.length })}</span>
                        <ChevronDown className="size-4 transition-transform group-open:rotate-180" aria-hidden="true" />
                      </summary>
                      <ul className="divide-y divide-border/60 border-t border-border/60">
                        {g.points.map((p) => (
                          <li
                            key={p.id}
                            onMouseEnter={() => setHover(p.id)}
                            onMouseLeave={() => setHover(null)}
                            className={cn(
                              "relative flex items-center justify-between gap-2 px-3.5 py-2.5",
                              hover === p.id && "bg-accent/50",
                            )}
                          >
                            <div className="min-w-0 flex-1 space-y-0.5">
                              <Link
                                href={"/pontos/" + p.id}
                                locale={locale}
                                className="block truncate text-sm font-semibold text-foreground after:absolute after:inset-0"
                              >
                                {labels.point} {p.id}
                                {p.reference ? ` · ${p.reference}` : ""}
                              </Link>
                              <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground tabular-nums">
                                <StatusBadge condition={p.condition} label={labels.statusShort[p.condition]} size="sm" />
                                {p.collection && <span>{displayDate(p)}</span>}
                              </div>
                            </div>
                            <div className="flex shrink-0 items-center gap-1">
                              {p.condition === "PROPRIA" && p.score != null ? (
                                <span className="font-display text-base tabular-nums text-foreground">{p.score}</span>
                              ) : (
                                <span className="text-xs font-semibold text-muted-foreground">—</span>
                              )}
                              <ChevronRight className="size-4 text-muted-foreground" aria-hidden="true" />
                            </div>
                          </li>
                        ))}
                      </ul>
                    </details>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {/* Map View */}
        <div className={cn("min-w-0", view === "map" ? "block" : "hidden", desktopSplit && "lg:block")}>
          <div className="h-[calc(100dvh-16rem)] min-h-[420px] lg:sticky lg:top-20 lg:h-[calc(100dvh-6.5rem)]">
            <BeachMap
              key={mapFocusPoint ?? "default"}
              points={filtered}
              labels={labels}
              locale={locale}
              highlight={hover}
              initialSelectedId={mapFocusPoint}
              cooperative={false}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
