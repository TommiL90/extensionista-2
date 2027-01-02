"use client";
import { List, LocateFixed, Map as MapIcon, Search, X } from "lucide-react";
import { ChevronDown, ChevronRight } from "./sprite-icons";
import dynamic from "next/dynamic";
import { useSearchParams } from "next/navigation";
import { Suspense, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { Link } from "@/i18n/navigation";
import type { Condition, SportKey, Zone } from "@/lib/types";
import { distanceKm, formatDistance } from "@/lib/geo";
import { fill, plural } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { Locale, Messages } from "@/messages";
import { IslandMiniMap } from "./island-mini-map";
import { ShorelineBead, StatusBadge } from "./status-badge";
import { useGeolocation } from "./use-geolocation";
import { Conditions, WindMapLegend } from "./conditions";
import type { ConditionsView, WindFlow } from "@/lib/conditions";
import type { TouristMessages } from "@/messages/tourist";

export interface ExplorerPoint {
  id: number;
  beachId: string;
  coverage: string | null;
  beach: string;
  reference: string;
  zone: Zone;
  lat: number;
  lng: number;
  condition: Condition;
  collection: string | null;
  collectionLabel?: string | null;
  score: number | null;
  rank: number | null;
  windMean?: number | null;
  sports?: SportKey[];
  conditions?: ConditionsView | null;
}

export interface ExplorerLabels {
  ranking: Messages["ranking"];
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
  ux: Messages["ux"];
  plurals: Messages["plurals"];
  locationNote: string;
  notAvailable: string;
  tourist?: TouristMessages;
}

type SortKey = "score" | "name" | "wind" | "distance";

const BeachMap = dynamic(() => import("./beach-map").then((m) => m.BeachMap), {
  ssr: false,
  loading: () => <div className="h-full w-full animate-pulse rounded-2xl bg-muted" />,
});

function normalizeSearch(s: string): string {
  return s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();
}

const displayDate = (p: ExplorerPoint) => p.collectionLabel ?? p.collection?.split("-").reverse().join("/") ?? null;

const useIsoLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

function parseFilters(search: string, defaultView: "list" | "map") {
  const params = new URLSearchParams(search);
  const point = Number(params.get("point"));
  const sort = params.get("sort");
  return {
    view: (params.get("view") === "map" ? "map" : defaultView) as "list" | "map",
    zone: (["norte", "leste", "sul", "centro"].includes(params.get("zone") ?? "") ? params.get("zone") : "all") as Zone | "all",
    status: (["PROPRIA", "IMPROPRIA", "SUSPENSO"].includes(params.get("status") ?? "") ? params.get("status") : "all") as Condition | "all",
    sport: (["surf", "kite", "sup"].includes(params.get("sport") ?? "") ? params.get("sport") : "all") as SportKey | "all",
    q: params.get("q") ?? "",
    point: Number.isFinite(point) && point > 0 ? point : null,
    sort: (sort === "name" || sort === "wind" ? sort : "score") as SortKey,
    focus: params.get("focus") === "search",
  };
}

function UrlBridge({ onChange }: { onChange: (search: string) => void }) {
  const params = useSearchParams();
  const search = params.toString();
  useEffect(() => {
    onChange(search);
  }, [search, onChange]);
  return null;
}

export function BeachExplorer({
  points,
  labels,
  locale,
  defaultView = "list",
  desktopSplit = true,
  windFlow,
}: {
  points: ExplorerPoint[];
  labels: ExplorerLabels;
  locale: Locale;
  defaultView?: "list" | "map";
  desktopSplit?: boolean;
  windFlow?: WindFlow[];
}) {
  const searchInputRef = useRef<HTMLInputElement>(null);
  const dockRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<HTMLDivElement>(null);
  const [ready, setReady] = useState(false);
  const [reveal, setReveal] = useState(0);
  const [mapVisible, setMapVisible] = useState(false);
  const lastUrl = useRef<string | null>(null);
  const geo = useGeolocation();

  const [view, setView] = useState<"list" | "map">(defaultView);
  const [zone, setZone] = useState<Zone | "all">("all");
  const [statusFilter, setStatusFilter] = useState<Condition | "all">("all");
  const [sport, setSport] = useState<SportKey | "all">("all");
  const [query, setQuery] = useState<string>("");
  const [sort, setSort] = useState<SortKey>("score");
  const [hover, setHover] = useState<number | null>(null);
  const [mapFocusPoint, setMapFocusPoint] = useState<number | null>(null);

  // A lista padrão é renderizada no HTML estático; os filtros da URL entram antes da primeira pintura.
  useIsoLayoutEffect(() => {
    const f = parseFilters(window.location.search, defaultView);
    setView(f.view);
    setZone(f.zone);
    setStatusFilter(f.status);
    setSport(f.sport);
    setQuery(f.q);
    setSort(f.sort);
    setHover(f.point);
    setMapFocusPoint(f.point);
    if (f.point != null && f.view === "map") setReveal((n) => n + 1);
    if (f.focus) searchInputRef.current?.focus();
    lastUrl.current = new URLSearchParams(window.location.search).toString();
    setReady(true);
  }, [defaultView]);

  const onExternalUrl = useCallback((search: string) => {
    if (lastUrl.current == null || search === lastUrl.current) return;
    // Ignora notificações atrasadas de uma URL que já mudou.
    const current = new URLSearchParams(window.location.search).toString();
    if (search !== current) return;
    lastUrl.current = search;
    const f = parseFilters(search, defaultView);
    setView(f.view);
    setZone(f.zone);
    setStatusFilter(f.status);
    setSport(f.sport);
    setQuery(f.q);
    setSort(f.sort);
    setHover(f.point);
    setMapFocusPoint(f.point);
    if (f.point != null && f.view === "map") setReveal((n) => n + 1);
    if (f.focus) searchInputRef.current?.focus();
  }, [defaultView]);

  useEffect(() => {
    if (!ready) return;
    const params = new URLSearchParams();
    if (view !== "list") params.set("view", view);
    if (zone !== "all") params.set("zone", zone);
    if (statusFilter !== "all") params.set("status", statusFilter);
    if (sport !== "all") params.set("sport", sport);
    if (query.trim()) params.set("q", query.trim());
    if (sort === "name" || sort === "wind") params.set("sort", sort);
    if (mapFocusPoint != null && view === "map") params.set("point", String(mapFocusPoint));
    const qs = params.toString();
    lastUrl.current = qs;
    const nextUrl = window.location.pathname + (qs ? "?" + qs : "") + window.location.hash;
    if (nextUrl !== window.location.pathname + window.location.search + window.location.hash) {
      window.history.replaceState(null, "", nextUrl);
    }
    try {
      sessionStorage.setItem("qp-praias-query", qs);
    } catch {
      // Armazenamento indisponível: o link de volta usa a lista padrão.
    }
  }, [ready, view, zone, statusFilter, sport, query, sort, mapFocusPoint]);

  useEffect(() => {
    const el = mapRef.current;
    if (!el || mapVisible) return;
    if (!("IntersectionObserver" in window)) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setMapVisible(true);
      return;
    }
    const observer = new IntersectionObserver((entries) => {
      if (entries.some((e) => e.isIntersecting)) {
        setMapVisible(true);
        observer.disconnect();
      }
    }, { rootMargin: "200px" });
    observer.observe(el);
    return () => observer.disconnect();
  }, [mapVisible]);

  useEffect(() => {
    if (!reveal) return;
    const frame = requestAnimationFrame(() => {
      const el = mapRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const desktop = window.matchMedia("(min-width: 1024px)").matches;
      const header = document.querySelector("body > header, header")?.getBoundingClientRect().height ?? 56;
      const dock = dockRef.current;
      const dockSticky = dock && getComputedStyle(dock).position === "sticky";
      const topLimit = header + (dockSticky ? dock.getBoundingClientRect().height : 0) + 8;
      const nav = document.querySelector<HTMLElement>("[data-mobile-nav]");
      const bottomLimit = window.innerHeight - (!desktop && nav ? nav.getBoundingClientRect().height : 0) - 8;
      if (rect.top >= topLimit - 1 && rect.bottom <= bottomLimit + 1) return;
      let delta = rect.top - topLimit;
      if (rect.height > bottomLimit - topLimit) delta = rect.bottom - bottomLimit;
      window.scrollTo({ top: Math.max(0, window.scrollY + delta), behavior: "auto" });
    });
    return () => cancelAnimationFrame(frame);
  }, [reveal]);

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

  const wholeBeaches = useMemo(() => {
    const groups = new Map<string, ExplorerPoint[]>();
    for (const point of points) {
      const group = groups.get(point.beachId) ?? [];
      group.push(point);
      groups.set(point.beachId, group);
    }
    return groups;
  }, [points]);

  const groupedBeaches = useMemo(() => {
    const visible = new Set(filtered);
    const groups = [...wholeBeaches.entries()].flatMap(([beachId, allPoints]) => {
      const pts = allPoints.filter((point) => visible.has(point));
      if (!pts.length) return [];
      const sortedPts = pts.sort((a, b) => {
        if (sort === "wind") return (a.windMean ?? 999) - (b.windMean ?? 999) || a.id - b.id;
        return (b.score ?? -1) - (a.score ?? -1) || a.id - b.id;
      });
      const cleanPts = sortedPts.filter((p) => p.condition === "PROPRIA");
      const bestClean = cleanPts[0] ?? null;
      const topScore = bestClean?.score ?? -1;
      const minWind = Math.min(...sortedPts.map((p) => p.windMean ?? 999));
      const location = geo.coords;
      const distancePoints = cleanPts.length ? cleanPts : sortedPts;
      const distance = location ? Math.min(...distancePoints.map((p) => distanceKm(location, p))) : Infinity;
      const matchedReference = normalizedQ
        ? sortedPts.some((p) => normalizeSearch(p.reference).includes(normalizedQ))
        : false;
      return {
        beachId,
        beach: sortedPts[0].beach,
        zone: sortedPts[0].zone,
        points: sortedPts,
        allPoints,
        improper: allPoints.filter((p) => p.condition === "IMPROPRIA").length,
        suspended: allPoints.filter((p) => p.condition === "SUSPENSO").length,
        cleanCount: cleanPts.length,
        bestClean,
        topScore,
        minWind,
        matchedReference,
        distance,
      };
    });

    groups.sort((a, b) => {
      if (sort === "distance" && geo.coords) {
        return Number(b.cleanCount > 0) - Number(a.cleanCount > 0) || a.distance - b.distance || a.beach.localeCompare(b.beach);
      }
      if (sort === "name") return a.beach.localeCompare(b.beach);
      if (sort === "wind") return a.minWind - b.minWind || b.topScore - a.topScore;
      return b.topScore - a.topScore || b.cleanCount - a.cleanCount || a.beach.localeCompare(b.beach);
    });
    return groups;
  }, [wholeBeaches, filtered, sort, normalizedQ, geo.coords]);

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
    setMapVisible(true);
    setReveal((n) => n + 1);
  };

  const locate = () => {
    if (geo.coords) {
      setSort("distance");
      return;
    }
    geo.request(() => setSort("distance"));
  };

  const collectionText = (p: ExplorerPoint) => labels.collection + ": " + (displayDate(p) ?? labels.notAvailable);
  const distanceText = (km: number) => fill(labels.ux.distance, { d: formatDistance(km, locale) });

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
      <div ref={dockRef} className={cn("-mx-4 border-b bg-background/95 px-4 py-2.5 backdrop-blur-md", view === "map" ? "lg:sticky lg:top-16 lg:z-20" : "sticky top-14 z-20 lg:top-16")}>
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
                aria-label={labels.ux.searchLabel}
                className="min-h-11 w-full min-w-0 rounded-md bg-transparent text-base text-foreground placeholder:text-muted-foreground sm:text-sm [&::-webkit-search-cancel-button]:hidden [&::-webkit-search-cancel-button]:appearance-none"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => {
                    setQuery("");
                    searchInputRef.current?.focus();
                  }}
                  aria-label={labels.searchClear}
                  className="-mr-1 inline-flex size-11 shrink-0 items-center justify-center rounded-full text-muted-foreground hover:bg-card hover:text-foreground"
                >
                  <X className="size-4" aria-hidden="true" />
                </button>
              )}
            </div>

            {desktopSplit && (
              <div
                className="relative inline-grid shrink-0 grid-cols-2 rounded-xl bg-surface-inset p-1 lg:hidden"
                role="group"
                aria-label={`${labels.list} / ${labels.map}`}
              >
                <span
                  aria-hidden="true"
                  className={cn(
                    "pointer-events-none absolute inset-y-1 left-1 w-[calc(50%-4px)] rounded-lg bg-card shadow-sm transition-transform duration-220 ease-(--ease-in-out)",
                    view === "map" && "translate-x-full",
                  )}
                />
                <button
                  type="button"
                  aria-pressed={view === "list"}
                  onClick={() => setView("list")}
                  className={cn(
                    "relative z-10 inline-flex min-h-11 min-w-11 items-center justify-center gap-1 rounded-lg px-2 text-xs font-bold transition-colors duration-200 ease-(--ease-in-out) tap-press",
                    view === "list" ? "text-foreground" : "text-muted-foreground",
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
                    "relative z-10 inline-flex min-h-11 min-w-11 items-center justify-center gap-1 rounded-lg px-2 text-xs font-bold transition-colors duration-200 ease-(--ease-in-out) tap-press",
                    view === "map" ? "text-foreground" : "text-muted-foreground",
                  )}
                >
                  <MapIcon className="size-3.5" aria-hidden="true" />
                  {labels.map}
                </button>
              </div>
            )}
          </div>

          {/* Single-Row Horizontal Filter Chips */}
          <div className="-mx-4 flex items-center gap-1.5 overflow-x-auto px-4 py-1 no-scrollbar" role="group" aria-label={labels.ux.filters}>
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
          <div className="flex flex-wrap items-center justify-between gap-1.5 text-xs text-muted-foreground">
            <span className="min-w-0 flex-1 basis-20 font-semibold leading-tight tabular-nums" aria-live="polite">
              {plural(labels.plurals.beach, groupedBeaches.length, locale)} · {plural(labels.plurals.point, filtered.length, locale)}
            </span>
            <div className="ml-auto flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={locate}
                disabled={geo.state === "loading"}
                aria-pressed={sort === "distance" && geo.coords != null}
                title={labels.locationNote}
                aria-label={labels.ux.nearMe}
                className={cn(
                  "inline-flex min-h-11 items-center gap-1 rounded-lg border px-2 text-xs font-semibold tap-press disabled:opacity-70",
                  sort === "distance" && geo.coords ? "border-primary bg-primary text-primary-foreground" : "border-border bg-card text-foreground hover:bg-accent",
                )}
              >
                <LocateFixed className="size-4 shrink-0" aria-hidden="true" />
                {geo.state === "loading" ? labels.ux.locating : labels.ux.nearShort}
              </button>
              <label className="inline-flex items-center gap-1.5">
                <span className="sr-only">{labels.sortLabel}</span>
                <select
                  aria-label={labels.sortLabel}
                  value={sort}
                  onChange={(e) => {
                    const next = e.target.value as SortKey;
                    if (next === "distance" && !geo.coords) locate();
                    else setSort(next);
                  }}
                  className="min-h-11 rounded-lg border border-border bg-card px-2 text-xs font-semibold text-foreground"
                >
                  <option value="score">{labels.sortScore}</option>
                  <option value="name">{labels.sortName}</option>
                  <option value="wind">{labels.sortWind}</option>
                  <option value="distance">{labels.ux.sortDistance}</option>
                </select>
              </label>
            </div>
          </div>
        </div>
      </div>

      {(geo.state === "error" || geo.coords) && (
        <p role="status" className="text-xs text-muted-foreground">
          {geo.state === "error" ? labels.ux.locationDenied : labels.locationNote}
        </p>
      )}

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
                if (g.allPoints.length === 1) {
                  const p = g.points[0];
                  return (
                    <li
                      key={p.id}
                      onMouseEnter={() => setHover(p.id)}
                      onMouseLeave={() => setHover(null)}
                      className={cn(
                        "group relative flex min-w-0 flex-wrap items-center gap-3 rounded-2xl bg-card p-3 card-elevated card-press",
                        hover === p.id && "ring-2 ring-primary/40",
                      )}
                    >
                      <button
                        type="button"
                        onClick={() => openPointOnMap(p.id)}
                        aria-label={labels.mapPinAria.replace("{beach}", p.beach)}
                        className="hover-lift relative z-10 shrink-0 rounded-xl tap-press"
                      >
                        <IslandMiniMap
                          label={labels.mapPinAria.replace("{beach}", p.beach)}
                          pins={[{ id: p.id, lat: p.lat, lng: p.lng, condition: p.condition, primary: true }]}
                          className="size-16"
                        />
                      </button>

                      <div className="min-w-0 flex-1 space-y-1">
                        <div className="flex flex-col">
                          <Link
                            href={"/pontos/" + p.id}
                            locale={locale}
                            className="card-link text-base font-bold leading-snug break-words text-foreground after:absolute after:inset-0"
                          >
                            {p.beach}
                          </Link>
                          <span className="text-xs text-muted-foreground">{labels.zones[p.zone]}</span>
                        </div>
                        <p className="break-words text-xs text-muted-foreground">
                          {labels.point} {p.id}
                          {p.reference ? ` · ${p.reference}` : ""}
                        </p>
                        <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground tabular-nums">
                          <StatusBadge condition={p.condition} label={labels.statusShort[p.condition]} size="sm" />
                          <span className="w-full">{collectionText(p)}</span>
                          {geo.coords && <span className="w-full font-semibold text-foreground">{distanceText(distanceKm(geo.coords, p))}</span>}
                        </div>
                      </div>
                      <div className="flex shrink-0 items-center gap-1">
                        {p.condition === "PROPRIA" && p.score != null ? (
                          <span className="font-display text-xl tabular-nums text-foreground"><span className="sr-only">{labels.score} </span>{p.score}</span>
                        ) : (
                          <span className="text-sm font-semibold text-muted-foreground">—</span>
                        )}
                        <ChevronRight className="size-4 text-muted-foreground" aria-hidden="true" />
                      </div>
                      {p.conditions && <div className="w-full min-w-0 text-foreground"><Conditions c={p.conditions} /></div>}
                    </li>
                  );
                }

                // Multi-Point Beach Group Card with Mini-Map Square + Shoreline Beadline
                const { allPoints } = g;
                const autoOpen = g.points.length === 1 || g.matchedReference || statusFilter === "IMPROPRIA" || statusFilter === "SUSPENSO";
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
                          <div className="flex flex-col items-start gap-1">
                            <div className="min-w-0">
                              <h2 className="text-base font-extrabold leading-snug break-words text-foreground">{g.beach}</h2>
                              <p className="text-xs text-muted-foreground">{labels.zones[g.zone]}</p>
                            </div>
                            <span
                              className={cn(
                                "shrink-0 rounded-full px-2.5 py-0.5 text-xs font-bold tabular-nums",
                                allPoints.length !== g.points.length ? "bg-secondary text-secondary-foreground" : g.cleanCount > 0 ? "bg-propria text-propria-foreground" : "bg-impropria text-impropria-foreground",
                              )}
                            >
                              {focusPin.coverage}
                            </span>
                          </div>

                          {/* Signature Shoreline Beadline */}
                          <div className="flex flex-wrap items-center gap-1.5" aria-hidden="true">
                            {allPoints.map((pt) => (
                              <ShorelineBead key={pt.id} condition={pt.condition} size="sm" />
                            ))}
                          </div>
                          {(g.improper > 0 || g.suspended > 0) && (
                            <p className="text-xs font-semibold">
                              {[
                                g.improper > 0 && plural(labels.plurals.improper, g.improper, locale),
                                g.suspended > 0 && plural(labels.plurals.suspended, g.suspended, locale),
                              ].filter(Boolean).join(" · ")}
                            </p>
                          )}
                          {g.points.length < allPoints.length && (
                            <div className="text-sm text-muted-foreground">
                              {fill(labels.ranking.filtered, { n: g.points.length, total: allPoints.length })}{" "}
                              <Link href={"/pontos/" + focusPin.id + "#related"} locale={locale} className="inline-flex min-h-10 items-center font-semibold text-primary underline">
                                {plural(labels.plurals.see, allPoints.length, locale)}
                              </Link>
                            </div>
                          )}
                          {geo.coords && <p className="text-xs font-semibold text-foreground">{distanceText(g.distance)}</p>}
                        </div>
                      </div>

                      {/* Best Clean Stretch Direct Link (flat tonal row, no nested border box) */}
                      {g.bestClean && (
                        <Link
                          href={"/pontos/" + g.bestClean.id}
                          locale={locale}
                          className="flex min-h-11 items-center justify-between gap-2 rounded-xl bg-secondary/60 px-3 py-2 text-xs font-semibold text-secondary-foreground hover:bg-accent tap-press"
                        >
                          <span className="flex min-w-0 flex-col gap-0.5 break-words">
                            <span>
                              {labels.bestStretch}: {labels.point} {g.bestClean.id}
                              {g.bestClean.reference ? " · " + g.bestClean.reference : ""}
                            </span>
                            <span className="font-normal">{collectionText(g.bestClean)}</span>
                            {g.bestClean.conditions && <span className="text-sm font-bold">{g.bestClean.conditions.storm ?? g.bestClean.conditions.why}</span>}
                          </span>
                          <span className="inline-flex shrink-0 items-center gap-1 font-bold">
                            {g.bestClean.score != null && <span className="font-display text-sm tabular-nums"><span className="sr-only">{labels.score} </span>{g.bestClean.score}</span>}
                            <ChevronRight className="size-3.5" aria-hidden="true" />
                          </span>
                        </Link>
                      )}
                    </div>

                    {/* Expandable Points List */}
                    <details open={autoOpen} className="group border-t border-border/60 bg-background/40">
                      <summary className="flex min-h-11 cursor-pointer focus-inset list-none items-center justify-between px-3.5 text-xs font-bold text-primary hover:bg-accent/40">
                        <span className="group-open:hidden">{plural(labels.plurals.see, g.points.length, locale)}</span>
                        <span className="hidden group-open:inline">{labels.hidePoints}</span>
                        <ChevronDown className="size-4 transition-transform duration-200 ease-(--ease-out) group-open:rotate-180" aria-hidden="true" />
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
                                className="card-link block break-words text-sm font-semibold text-foreground after:absolute after:inset-0"
                              >
                                {labels.point} {p.id}
                                {p.reference ? ` · ${p.reference}` : ""}
                              </Link>
                              <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground tabular-nums">
                                <StatusBadge condition={p.condition} label={labels.statusShort[p.condition]} size="sm" />
                                <span>{collectionText(p)}</span>
                                {geo.coords && <span>{distanceText(distanceKm(geo.coords, p))}</span>}
                              </div>
                              {p.conditions && <div className="mt-2 text-foreground"><Conditions c={p.conditions} /></div>}
                            </div>
                            <div className="flex shrink-0 items-center gap-1">
                              {p.condition === "PROPRIA" && p.score != null ? (
                                <span className="font-display text-base tabular-nums text-foreground"><span className="sr-only">{labels.score} </span>{p.score}</span>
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
          <div ref={mapRef} className="h-[calc(100dvh-9rem-env(safe-area-inset-bottom))] min-h-[440px] max-h-[720px] lg:sticky lg:top-[17rem] lg:h-[calc(100dvh-18rem)] lg:max-h-none lg:min-h-[480px]">
            {mapVisible ? (
              <BeachMap
                key={mapFocusPoint ?? "default"}
                points={filtered}
                windFlow={windFlow}
                labels={labels}
                locale={locale}
                highlight={hover}
                initialSelectedId={mapFocusPoint}
                cooperative
                userLocation={geo.coords}
                onLocate={(c) => {
                  geo.setCoords(c);
                  geo.setState("idle");
                  setSort("distance");
                }}
                onShowList={() => {
                  setView("list");
                  searchInputRef.current?.focus();
                }}
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center rounded-2xl border bg-muted text-sm text-muted-foreground">
                {labels.ux.mapLoading}
              </div>
            )}
          </div>
          {labels.tourist && <WindMapLegend t={labels.tourist} locale={locale} />}
        </div>
      </div>
      <Suspense fallback={null}>
        <UrlBridge onChange={onExternalUrl} />
      </Suspense>
    </div>
  );
}
