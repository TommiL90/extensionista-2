"use client";
import { ChevronRight, CloudRain, LocateFixed, Navigation, Thermometer, Waves, Wind } from "lucide-react";
import { useMemo, useState } from "react";
import { Link } from "@/i18n/navigation";
import { gmapsUrl } from "@/lib/links";
import type { Zone } from "@/lib/types";
import { cn } from "@/lib/utils";
import type { Locale, Messages } from "@/messages";
import { distanceKm, formatDistance, nearestSuitable } from "@/lib/geo";
import { fill } from "@/lib/format";
import { useGeolocation } from "./use-geolocation";
import type { SportKey } from "@/server/marine";
import type { HomePointItem } from "@/server/view-models";
import { IslandMiniMap } from "./island-mini-map";
import { GustBadge, StatusBadge } from "./status-badge";

type LensKey = "all" | SportKey | Zone;

export interface HomeRankingLabels {
  lensAll: string;
  bestToday: string;
  alsoGreat: string;
  routesShort: string;
  seeDetails: string;
  collection: string;
  point: string;
  score: string;
  gust: string;
  noLensResults: string;
  resetLens: string;
  incomplete: string;
  mapPinAria: string;
  statusShort: Record<"PROPRIA" | "IMPROPRIA" | "SUSPENSO", string>;
  zones: Record<Zone, string>;
  sports: Record<SportKey, string>;
  ux: Messages["ux"];
  locationNote: string;
  notAvailable: string;
}

function pickTop5ForLens(top5: HomePointItem[], eligible: HomePointItem[], lens: LensKey): HomePointItem[] {
  if (lens === "all") return top5;
  const filtered = eligible.filter((p) =>
    lens === "surf" || lens === "kite" || lens === "sup" ? p.sports.includes(lens) : p.zone === lens,
  );
  const picked: HomePointItem[] = [];
  const seenBeaches = new Set<string>();
  for (const item of filtered) {
    if (seenBeaches.has(item.beachId)) continue;
    picked.push(item);
    seenBeaches.add(item.beachId);
    if (picked.length >= 5) break;
  }
  return picked;
}

export function HomeRanking({
  top5,
  eligible,
  incomplete,
  locale,
  labels,
}: {
  top5: HomePointItem[];
  eligible: HomePointItem[];
  incomplete: boolean;
  locale: Locale;
  labels: HomeRankingLabels;
}) {
  const [lens, setLens] = useState<LensKey>("all");
  const [nearby, setNearby] = useState(false);
  const geo = useGeolocation();

  const items = useMemo(() => {
    if (nearby && geo.coords) return nearestSuitable(eligible, geo.coords, 5);
    return pickTop5ForLens(top5, eligible, lens);
  }, [top5, eligible, lens, nearby, geo.coords]);

  const chooseLens = (next: LensKey) => {
    setNearby(false);
    setLens(next);
  };
  const locate = () => {
    if (geo.coords) setNearby(true);
    else geo.request(() => setNearby(true));
  };
  const distanceLabel = (p: HomePointItem) =>
    nearby && geo.coords ? fill(labels.ux.distance, { d: formatDistance(distanceKm(geo.coords, p), locale) }) : null;

  const sportPills: { key: SportKey; label: string }[] = [
    { key: "surf", label: labels.sports.surf.split("/")[0] },
    { key: "kite", label: labels.sports.kite.split("/")[0] },
    { key: "sup", label: labels.sports.sup.split("/")[0] },
  ];
  const zonePills: { key: Zone; label: string }[] = [
    { key: "norte", label: labels.zones.norte },
    { key: "leste", label: labels.zones.leste },
    { key: "sul", label: labels.zones.sul },
    { key: "centro", label: labels.zones.centro },
  ];

  const pillClass = (active: boolean) =>
    cn(
      "inline-flex min-h-11 shrink-0 items-center rounded-full border px-3.5 text-sm font-semibold whitespace-nowrap transition-colors tap-press",
      active ? "border-primary bg-primary text-primary-foreground" : "border-border bg-card text-foreground hover:bg-accent",
    );

  const hero = items[0];
  const rest = items.slice(1);
  const activeLensLabel =
    nearby && geo.coords
      ? labels.ux.nearTitle
      : lens === "all"
      ? labels.bestToday
      : lens === "surf" || lens === "kite" || lens === "sup"
        ? labels.sports[lens].split("/")[0]
        : labels.zones[lens];

  return (
    <div className="min-w-0 space-y-3">
      {/* Quick Lens Pill Rail */}
      <div className="-mx-4 flex items-center gap-1.5 overflow-x-auto px-4 py-0.5 no-scrollbar" role="group" aria-label={labels.ux.filters}>
        <button type="button" aria-pressed={!nearby && lens === "all"} onClick={() => chooseLens("all")} className={pillClass(!nearby && lens === "all")}>
          {labels.lensAll}
        </button>
        <button
          type="button"
          onClick={locate}
          disabled={geo.state === "loading"}
          aria-pressed={nearby && geo.coords != null}
          aria-label={labels.ux.nearMe}
          title={labels.locationNote}
          className={cn(pillClass(nearby && geo.coords != null), "gap-1.5")}
        >
          <LocateFixed className="size-4 shrink-0" aria-hidden="true" />
          {geo.state === "loading" ? labels.ux.locating : labels.ux.nearShort}
        </button>
        {sportPills.map((s) => (
          <button key={s.key} type="button" aria-pressed={!nearby && lens === s.key} onClick={() => chooseLens(s.key)} className={pillClass(!nearby && lens === s.key)}>
            {s.label}
          </button>
        ))}
        <span className="mx-0.5 h-5 w-px shrink-0 bg-border" aria-hidden="true" />
        {zonePills.map((z) => (
          <button key={z.key} type="button" aria-pressed={!nearby && lens === z.key} onClick={() => chooseLens(z.key)} className={pillClass(!nearby && lens === z.key)}>
            {z.label}
          </button>
        ))}
      </div>

      <p role="status" className={cn("text-xs text-muted-foreground", !(geo.state === "error" || nearby) && "sr-only")}>
        {geo.state === "error" ? labels.ux.locationDenied : nearby ? labels.locationNote : ""}
      </p>

      {incomplete && !nearby && lens === "all" && <p className="text-sm font-semibold text-warning-foreground">{labels.incomplete}</p>}

      {!hero ? (
        <div className="rounded-2xl bg-card p-6 text-center card-elevated space-y-3">
          <p className="font-semibold text-foreground">{labels.noLensResults}</p>
          <button
            type="button"
            onClick={() => chooseLens("all")}
            className="inline-flex min-h-11 items-center rounded-full bg-primary px-5 text-sm font-semibold text-primary-foreground tap-press"
          >
            {labels.resetLens}
          </button>
        </div>
      ) : (
        <div className="grid min-w-0 gap-4 lg:grid-cols-12 lg:items-start">
          {/* #1 Focal Hero Card */}
          <article
            data-point={hero.id}
            className="group relative min-w-0 rounded-[20px] bg-primary p-4 text-primary-foreground shadow-md tap-press sm:p-5 lg:col-span-7"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-sun px-3 py-1 text-xs font-bold text-sun-foreground">
                <span className="font-display text-sm">#1</span>
                <span>{activeLensLabel}</span>
              </span>
              <div className="flex flex-wrap items-center gap-1.5">
                <StatusBadge condition={hero.condition} label={labels.statusShort[hero.condition]} size="sm" />
                {hero.gustWarning && <GustBadge label={labels.gust} size="sm" />}
              </div>
            </div>

            <div className="mt-3.5 flex items-start justify-between gap-3">
              <div className="min-w-0 flex-1 space-y-1">
                <h2 className="text-xl font-extrabold leading-tight tracking-tight sm:text-2xl">
                  <Link href={"/pontos/" + hero.id} locale={locale} className="card-link card-link-on-dark after:absolute after:inset-0">
                    {hero.beach}
                  </Link>
                </h2>
                <p className="text-xs font-medium text-primary-foreground/85 sm:text-sm">
                  {labels.point} {hero.id} · {labels.zones[hero.zone]}
                </p>
                {hero.reference && (
                  <p className="break-words text-xs text-primary-foreground/85">{hero.reference}</p>
                )}
                {distanceLabel(hero) && <p className="text-sm font-semibold">{distanceLabel(hero)}</p>}
              </div>

              <div className="flex shrink-0 items-center gap-3">
                {hero.score != null && (
                  <div className="text-right">
                    <span className="font-display block text-4xl leading-none tabular-nums sm:text-[42px]">{hero.score}</span>
                    <span className="text-[11px] font-medium text-primary-foreground/80">{labels.score}/100</span>
                  </div>
                )}
                <Link
                  href={`/praias?view=map&point=${hero.id}`}
                  locale={locale}
                  aria-label={labels.mapPinAria.replace("{beach}", hero.beach)}
                  className="relative z-10 block shrink-0 rounded-xl transition-transform hover:scale-[1.03]"
                >
                  <IslandMiniMap
                    variant="on-dark"
                    label={labels.mapPinAria.replace("{beach}", hero.beach)}
                    pins={[{ id: hero.id, lat: hero.lat, lng: hero.lng, condition: hero.condition, primary: true }]}
                    className="size-16 sm:size-20"
                  />
                </Link>
              </div>
            </div>

            {/* Core Telemetry Strip */}
            <div className="mt-3.5 flex flex-wrap items-center gap-x-3.5 gap-y-1.5 text-xs font-semibold text-primary-foreground/95 tabular-nums sm:text-sm">
              {hero.tempMax != null && (
                <span className="inline-flex items-center gap-1">
                  <Thermometer className="size-3.5 opacity-80" aria-hidden="true" />
                  {hero.tempMax}°C
                </span>
              )}
              {hero.windMean != null && (
                <span className="inline-flex items-center gap-1">
                  <Wind className="size-3.5 opacity-80" aria-hidden="true" />
                  {hero.windMean} km/h
                </span>
              )}
              {hero.precipProb != null && (
                <span className="inline-flex items-center gap-1">
                  <CloudRain className="size-3.5 opacity-80" aria-hidden="true" />
                  {hero.precipProb}%
                </span>
              )}
              {hero.waveMax != null && (
                <span className="inline-flex items-center gap-1">
                  <Waves className="size-3.5 opacity-80" aria-hidden="true" />
                  {hero.waveMax} m
                </span>
              )}
              {hero.sports.slice(0, 2).map((sp) => (
                <span key={sp} className="rounded-full bg-white/15 px-2 py-0.5 text-[11px] font-bold">
                  {labels.sports[sp].split("/")[0]}
                </span>
              ))}
            </div>

            <div className="mt-3 flex flex-wrap items-center justify-between gap-x-2 gap-y-1 border-t border-white/15 pt-2.5 text-xs">
              <span className="min-w-0 flex-1 text-primary-foreground/85">
                {labels.collection}: {hero.collectionLabel ?? labels.notAvailable}
              </span>
              <div className="flex shrink-0 items-center gap-3">
                <a
                  href={gmapsUrl(hero.lat, hero.lng)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="focus-on-dark relative z-10 inline-flex min-h-11 items-center gap-1 rounded-full bg-white/15 px-3 font-semibold text-white hover:bg-white/25"
                >
                  <Navigation className="size-3.5" aria-hidden="true" />
                  {labels.routesShort}
                </a>
                <span className="inline-flex items-center gap-0.5 font-semibold text-primary-foreground/95">
                  {labels.seeDetails}
                  <ChevronRight className="size-4" aria-hidden="true" />
                </span>
              </div>
            </div>
          </article>

          {/* #2–#5 Ranked Stack */}
          {rest.length > 0 && (
            <div className="min-w-0 space-y-2 lg:col-span-5">
              <h2 className="text-sm font-bold text-muted-foreground">{nearby ? labels.ux.sortDistance : labels.alsoGreat}</h2>
              <ol className="space-y-2.5">
                {rest.map((r, idx) => (
                  <li
                    key={r.id}
                    data-point={r.id}
                    className="group relative flex min-w-0 items-center gap-3 rounded-2xl bg-card p-3 card-elevated tap-press"
                  >
                    <Link
                      href={`/praias?view=map&point=${r.id}`}
                      locale={locale}
                      aria-label={labels.mapPinAria.replace("{beach}", r.beach)}
                      className="relative z-10 block shrink-0 rounded-xl transition-transform hover:scale-[1.03]"
                    >
                      <IslandMiniMap
                        label={labels.mapPinAria.replace("{beach}", r.beach)}
                        pins={[{ id: r.id, lat: r.lat, lng: r.lng, condition: r.condition, primary: true }]}
                        className="size-14 sm:size-16"
                      />
                    </Link>

                    <div className="min-w-0 flex-1 space-y-1">
                      <div className="flex items-baseline gap-1.5">
                        <span
                          className="font-display shrink-0 text-xs text-primary"
                          aria-label={`#${idx + 2}`}
                        >
                          #{idx + 2}
                        </span>
                        <h3 className="min-w-0 text-base font-bold leading-snug break-words text-foreground">
                          <Link href={"/pontos/" + r.id} locale={locale} className="card-link after:absolute after:inset-0">
                            {r.beach}
                          </Link>
                        </h3>
                      </div>

                      <p className="break-words text-xs text-muted-foreground">
                        {labels.zones[r.zone]} · {labels.point} {r.id}
                        {r.reference ? ` · ${r.reference}` : ""}
                      </p>

                      <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-muted-foreground tabular-nums">
                        <StatusBadge condition={r.condition} label={labels.statusShort[r.condition]} size="sm" />
                        {r.gustWarning && <GustBadge label={labels.gust} size="sm" />}
                        {r.tempMax != null && <span>{r.tempMax}°</span>}
                        {r.windMean != null && <span>{r.windMean} km/h</span>}
                        {r.waveMax != null && <span>{r.waveMax}m</span>}
                        <span className="w-full font-medium text-foreground">
                          {labels.collection}: {r.collection ? <time dateTime={r.collection}>{r.collectionLabel}</time> : labels.notAvailable}
                        </span>
                        {distanceLabel(r) && <span className="w-full font-semibold text-foreground">{distanceLabel(r)}</span>}
                      </div>
                    </div>

                    <div className="flex shrink-0 items-center gap-1">
                      {r.score != null && (
                        <span className="font-display text-xl tabular-nums text-foreground">{r.score}</span>
                      )}
                      <ChevronRight className="size-4 text-muted-foreground" aria-hidden="true" />
                    </div>
                  </li>
                ))}
              </ol>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
