"use client";
import { Kayak, ListOrdered, LocateFixed, Navigation, Waves, Wind } from "lucide-react";
import { ChevronRight } from "./sprite-icons";
import { Conditions } from "./conditions";
import { useEffect, useMemo, useState } from "react";
import { Link } from "@/i18n/navigation";
import { gmapsUrl } from "@/lib/links";
import type { SportKey, Zone } from "@/lib/types";
import { cn } from "@/lib/utils";
import type { Locale, Messages } from "@/messages";
import { distanceKm, formatDistance, nearestSuitable } from "@/lib/geo";
import { fill } from "@/lib/format";
import { useGeolocation } from "./use-geolocation";
import type { HomePointItem } from "@/server/view-models";
import { IslandMiniMap } from "./island-mini-map";
import { loadHomeDeferred } from "./home-deferred";
import { GustBadge, StatusBadge } from "./status-badge";

type LensKey = "all" | SportKey | Zone;

export interface HomeRankingLabels {
  ranking: Messages["ranking"];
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
  advantage,
  summary,
  eligible: eligibleProp,
  incomplete,
  locale,
  labels,
}: {
  top5: HomePointItem[];
  advantage: string | null;
  summary: string;
  /** Lista completa de pontos próprios; se omitida, é buscada sob demanda ao usar um filtro ou "perto de mim". */
  eligible?: HomePointItem[];
  incomplete: boolean;
  locale: Locale;
  labels: HomeRankingLabels;
}) {
  const [lens, setLens] = useState<LensKey>("all");
  const [nearby, setNearby] = useState(false);
  const [lastSeg, setLastSeg] = useState<"all" | "nearby">("all");
  const [interacted, setInteracted] = useState(false);
  const geo = useGeolocation();
  const [loadedEligible, setLoadedEligible] = useState<HomePointItem[] | null>(null);
  const [loadFailed, setLoadFailed] = useState(false);
  const eligible = eligibleProp ?? loadedEligible;
  const needsEligible = nearby || lens !== "all";

  useEffect(() => {
    if (eligibleProp || loadedEligible || !needsEligible) return;
    let cancelled = false;
    loadHomeDeferred(locale)
      .then((d) => {
        if (!cancelled) setLoadedEligible(d.eligible);
      })
      .catch(() => {
        if (!cancelled) setLoadFailed(true);
      });
    return () => {
      cancelled = true;
    };
  }, [eligibleProp, loadedEligible, needsEligible, locale]);

  // Mantém os cartões anteriores visíveis (com aria-busy + opacidade reduzida) enquanto o filtro carrega,
  // evitando o colapso de layout (~520px → 24px) sem rotular o Top 5 geral como resultado do filtro.
  const waiting = needsEligible && !eligible && !loadFailed;
  const showingFiltered = needsEligible && !waiting;

  const items = useMemo(() => {
    if (!eligible) return loadFailed && needsEligible ? [] : top5;
    if (nearby && geo.coords) return nearestSuitable(eligible, geo.coords, 5);
    return pickTop5ForLens(top5, eligible, lens);
  }, [top5, eligible, lens, nearby, geo.coords, loadFailed, needsEligible]);

  const warmDeferred = () => {
    if (!eligibleProp && !loadedEligible) {
      loadHomeDeferred(locale)
        .then((d) => setLoadedEligible(d.eligible))
        .catch(() => {});
    }
  };

  const chooseLens = (next: LensKey) => {
    setInteracted(true);
    setLoadFailed(false);
    setNearby(false);
    if (next === "all") setLastSeg("all");
    setLens(next);
  };
  const locate = () => {
    setInteracted(true);
    setLoadFailed(false);
    if (geo.coords) {
      setLastSeg("nearby");
      setNearby(true);
    } else {
      geo.request(() => {
        setLastSeg("nearby");
        setNearby(true);
      });
    }
  };
  const distanceLabel = (p: HomePointItem) =>
    nearby && geo.coords ? fill(labels.ux.distance, { d: formatDistance(distanceKm(geo.coords, p), locale) }) : null;

  const sports = [
    { key: "surf", Icon: Waves },
    { key: "kite", Icon: Wind },
    { key: "sup", Icon: Kayak },
  ] as const;
  const regions: Zone[] = ["norte", "leste", "sul", "centro"];
  const isActive = (key: LensKey) => !nearby && lens === key;
  const toggleLens = (key: SportKey | Zone) => chooseLens(isActive(key) ? "all" : key);
  const chip = (active: boolean, outlined = false) =>
    cn(
      "inline-flex min-h-11 min-w-11 flex-auto items-center justify-center gap-1 rounded-full border px-2 py-1 text-[13px] font-semibold leading-tight transition-colors tap-press sm:gap-1.5 sm:px-3.5 sm:text-sm lg:flex-none",
      active
        ? "border-primary bg-primary text-primary-foreground"
        : outlined ? "border-border bg-card text-foreground hover:bg-accent" : "border-transparent text-foreground hover:bg-secondary",
    );

  const t = labels.ranking;
  const hero = items[0];
  const rest = items.slice(1);
  const sport = sports.find(({ key }) => isActive(key));
  const region = regions.find(isActive);
  const activeLensLabel = !showingFiltered
    ? labels.bestToday
    : nearby
      ? labels.ux.nearTitle
      : sport
        ? labels.sports[sport.key].split("/")[0]
        : region
          ? labels.zones[region]
          : labels.bestToday;

  const heroRank = top5.findIndex((point) => point.id === hero?.id) + 1;
  const emptyMessage = waiting ? t.loading : !eligible && loadFailed && needsEligible ? t.loadError : labels.noLensResults;
  const viewKey = !showingFiltered ? "all" : nearby ? "nearby" : lens;
  const segPos = nearby ? "nearby" : isActive("all") ? "all" : lastSeg;
  const segActive = isActive("all") || nearby;

  return (
    <div className="min-w-0 space-y-2 sm:space-y-3" aria-busy={waiting || undefined}>
      <div
        className="flex flex-wrap items-center gap-x-2 gap-y-1 sm:gap-x-3 sm:gap-y-1.5"
        role="group"
        aria-label={labels.ux.filters}
        onPointerEnter={warmDeferred}
        onFocus={warmDeferred}
      >
        <div className="relative grid flex-auto grid-cols-2 rounded-full bg-secondary lg:flex-none">
          <span
            aria-hidden="true"
            className={cn(
              "pointer-events-none absolute inset-y-0 left-0 w-1/2 rounded-full bg-primary transition-[transform,opacity] duration-220 ease-(--ease-in-out)",
              segPos === "nearby" && "translate-x-full",
              segActive ? "scale-100 opacity-100" : "scale-95 opacity-0",
            )}
          />
          <button
            type="button"
            aria-pressed={isActive("all")}
            onClick={() => chooseLens("all")}
            className={cn(
              "relative z-10 inline-flex min-h-11 min-w-11 items-center justify-center gap-1 rounded-full px-2.5 py-1 text-[13px] font-semibold leading-tight transition-colors duration-200 ease-(--ease-in-out) tap-press sm:gap-1.5 sm:px-3.5 sm:text-sm",
              isActive("all") ? "text-primary-foreground" : "text-foreground hover:bg-primary/10",
            )}
          >
            <ListOrdered className="size-4 shrink-0" aria-hidden="true" />
            {labels.lensAll}
          </button>
          <button
            type="button"
            onClick={locate}
            disabled={geo.state === "loading"}
            aria-pressed={nearby}
            aria-label={labels.ux.nearMe}
            title={labels.locationNote}
            className={cn(
              "relative z-10 inline-flex min-h-11 min-w-11 items-center justify-center gap-1 rounded-full px-2.5 py-1 text-[13px] font-semibold leading-tight transition-colors duration-200 ease-(--ease-in-out) tap-press sm:gap-1.5 sm:px-3.5 sm:text-sm",
              nearby ? "text-primary-foreground" : "text-foreground hover:bg-primary/10",
            )}
          >
            <LocateFixed className="size-4 shrink-0" aria-hidden="true" />
            {geo.state === "loading" ? labels.ux.locating : labels.ux.nearShort}
          </button>
        </div>
        <div className="flex flex-auto gap-1.5 lg:flex-none" role="group" aria-label={t.activity}>
          {sports.map(({ key, Icon }) => (
            <button
              key={key}
              type="button"
              aria-pressed={isActive(key)}
              aria-label={labels.sports[key]}
              onClick={() => toggleLens(key)}
              className={chip(isActive(key), true)}
            >
              <Icon className={cn("size-4 shrink-0 max-[350px]:hidden", !isActive(key) && "text-primary")} aria-hidden="true" />
              {labels.sports[key].split("/")[0]}
            </button>
          ))}
        </div>
        <div className="flex min-w-0 flex-auto gap-0.5 lg:flex-none" role="group" aria-label={t.region}>
          {regions.map((key) => (
            <button
              key={key}
              type="button"
              aria-pressed={isActive(key)}
              onClick={() => toggleLens(key)}
              className={cn(chip(isActive(key)), "px-1.5 sm:px-3")}
            >
              {labels.zones[key]}
            </button>
          ))}
        </div>
      </div>

      <p className="sr-only" role="status" aria-atomic="true">
        {waiting ? t.loading : hero ? [activeLensLabel, items.length, hero.beach].join(" · ") : emptyMessage}
      </p>
      {needsEligible && hero && (sport || nearby) && (
        <p className="text-xs leading-snug text-muted-foreground sm:text-sm">{sport ? t.sportOrder : t.distanceOrder}</p>
      )}
      {hero && items.every((item) => item.conditions?.rainy) && (
        <p className="rounded-xl bg-warning px-3 py-1.5 text-xs font-semibold leading-snug text-warning-foreground sm:py-2 sm:text-sm">{t.rainDay}</p>
      )}
      <p role="status" className={cn("text-xs text-muted-foreground", !(geo.state === "error" || nearby) && "sr-only")}>
        {geo.state === "error" ? labels.ux.locationDenied : nearby ? labels.locationNote : ""}
      </p>

      {incomplete && !nearby && lens === "all" && <p className="text-sm font-semibold text-warning-foreground">{labels.incomplete}</p>}

      {!hero ? (
        <div
          key={`empty-${viewKey}`}
          className={cn(
            "flex min-h-[280px] flex-col items-center justify-center space-y-3 rounded-2xl bg-card p-6 text-center card-elevated sm:min-h-[320px]",
            interacted && "lens-enter",
          )}
        >
          <p className="font-semibold text-foreground">{emptyMessage}</p>
          <button
            type="button"
            onClick={() => chooseLens("all")}
            className="inline-flex min-h-11 items-center rounded-full bg-primary px-5 text-sm font-semibold text-primary-foreground tap-press"
          >
            {labels.resetLens}
          </button>
        </div>
      ) : (
        <div
          key={viewKey}
          className={cn("grid min-w-0 gap-4 transition-opacity duration-150 lg:grid-cols-12 lg:items-start", waiting && "pointer-events-none opacity-60")}
        >
          {/* #1 Focal Hero Card */}
          <article
            data-point={hero.id}
            className={cn(
              "group relative min-w-0 rounded-[20px] bg-primary p-3.5 text-primary-foreground shadow-md card-press sm:p-5 lg:col-span-7",
              interacted && !waiting && "lens-enter",
            )}
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-sun px-3 py-1 text-xs font-bold text-sun-foreground">
                <span className="font-display text-sm">#1</span>
                <span>{activeLensLabel}</span>
                {showingFiltered && heroRank > 0 && <span>· {fill(t.overall, { n: heroRank })}</span>}
              </span>
              <div className="flex flex-wrap items-center gap-1.5">
                <StatusBadge condition={hero.condition} label={labels.statusShort[hero.condition]} size="sm" />
                {hero.gustWarning && <GustBadge label={labels.gust} size="sm" />}
              </div>
            </div>

            <p className="mt-1.5 text-xs tabular-nums sm:mt-2 sm:text-sm">
              {labels.collection}: {hero.collectionLabel ?? labels.notAvailable}
              {hero.coverage && " · " + hero.coverage}
            </p>
            <div className="mt-2.5 flex items-start justify-between gap-3 sm:mt-3.5">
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

              <div className="shrink-0">
                <Link
                  href={`/praias?view=map&point=${hero.id}`}
                  locale={locale}
                  aria-label={labels.mapPinAria.replace("{beach}", hero.beach)}
                  className="hover-lift relative z-10 block shrink-0 rounded-xl tap-press"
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

            {hero.score != null && (
              <div className="mt-2 flex flex-wrap items-center justify-between gap-2 border-t border-primary-foreground/20 pt-2 sm:mt-3 sm:pt-3">
                <span className="text-sm font-semibold sm:text-base">{labels.score}</span>
                <span className="font-display text-2xl">{hero.score}<span className="font-sans text-sm">/100</span></span>
              </div>
            )}
            {!needsEligible && advantage && <p className="mt-1 text-xs leading-snug sm:text-sm">{advantage}</p>}
            {hero.conditions && <div className="mt-2 sm:mt-3.5"><Conditions c={hero.conditions} dark /></div>}
            {hero.sports.length > 0 && (
              <div className="mt-2 flex flex-wrap gap-1.5">
                {hero.sports.slice(0, 2).map((sp) => (
                  <span key={sp} className="rounded-full bg-primary-foreground/15 px-2 py-0.5 text-[11px] font-bold text-primary-foreground">
                    {labels.sports[sp].split("/")[0]}
                  </span>
                ))}
              </div>
            )}

            <div className="mt-2.5 flex flex-wrap items-center justify-between gap-x-2 gap-y-1 border-t border-primary-foreground/15 pt-2 text-xs sm:mt-3 sm:pt-2.5">
              <Link href={"/pontos/" + hero.id + "#why"} locale={locale} className="focus-on-dark relative z-10 inline-flex min-h-11 items-center text-sm font-bold underline underline-offset-2 tap-press">
                {fill(t.whyScore, { n: hero.score ?? 0 })}
              </Link>
              <div className="flex shrink-0 items-center gap-3">
                <a
                  href={gmapsUrl(hero.lat, hero.lng)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="focus-on-dark relative z-10 inline-flex min-h-11 items-center gap-1 rounded-full border border-primary-foreground/20 bg-primary-foreground/15 px-3 font-semibold text-primary-foreground transition-colors hover:bg-primary-foreground/20 tap-press"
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
            <div className={cn("min-w-0 space-y-2 lg:col-span-5", interacted && !waiting && "lens-enter-stagger")}>
              <h2 className="text-sm font-bold text-muted-foreground">{nearby ? labels.ux.sortDistance : labels.alsoGreat}</h2>
              <ol className="space-y-2.5">
                {rest.map((r, idx) => (
                  <li
                    key={r.id}
                    data-point={r.id}
                    className="group relative flex min-w-0 flex-wrap items-center gap-3 rounded-2xl bg-card p-3 card-elevated card-press"
                  >
                    <Link
                      href={`/praias?view=map&point=${r.id}`}
                      locale={locale}
                      aria-label={labels.mapPinAria.replace("{beach}", r.beach)}
                      className="hover-lift relative z-10 block shrink-0 rounded-xl tap-press"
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
                        <span className="w-full font-medium text-foreground">
                          {labels.collection}: {r.collection ? <time dateTime={r.collection}>{r.collectionLabel}</time> : labels.notAvailable}
                        </span>
                        {r.coverage && <span>{r.coverage}</span>}
                        {!nearby && (items[idx].score === r.score || items[idx + 2]?.score === r.score) && <span>{t.tie}</span>}
                        {distanceLabel(r) && <span className="w-full font-semibold text-foreground">{distanceLabel(r)}</span>}
                      </div>
                    </div>

                    <div className="flex shrink-0 items-center gap-1">
                      {r.score != null && (
                        <span className="flex flex-col items-end text-xs font-medium text-muted-foreground">
                          {t.comfort}<span className="font-display text-xl tabular-nums text-foreground">{r.score}</span>
                        </span>
                      )}
                      <ChevronRight className="size-4 text-muted-foreground" aria-hidden="true" />
                    </div>
                    {r.conditions && <div className="w-full min-w-0 text-foreground"><Conditions c={r.conditions} /></div>}
                  </li>
                ))}
              </ol>
            </div>
          )}
        </div>
      )}
      {!needsEligible && hero && <p className="text-sm leading-relaxed text-muted-foreground">{summary}</p>}
    </div>
  );
}
