"use client";
import { LocateFixed, Navigation } from "lucide-react";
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

  // Não misturar o ranking geral com os resultados de um filtro ainda em carregamento.
  const waiting = needsEligible && !eligible && !loadFailed;

  const items = useMemo(() => {
    if (!eligible) return needsEligible ? [] : top5;
    if (nearby && geo.coords) return nearestSuitable(eligible, geo.coords, 5);
    return pickTop5ForLens(top5, eligible, lens);
  }, [top5, eligible, lens, nearby, geo.coords, needsEligible]);

  const chooseLens = (next: LensKey) => {
    setLoadFailed(false);
    setNearby(false);
    setLens(next);
  };
  const locate = () => {
    setLoadFailed(false);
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

  const t = labels.ranking;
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

  const sport = sportPills.find((item) => !nearby && item.key === lens);
  const region = zonePills.find((item) => !nearby && item.key === lens);
  const heroRank = top5.findIndex((point) => point.id === hero?.id) + 1;
  const emptyMessage = waiting ? t.loading : !eligible && loadFailed && needsEligible ? t.loadError : labels.noLensResults;

  return (
    <div className="min-w-0 space-y-3" aria-busy={waiting || undefined}>
      {/* Quick Lens Pill Rail */}
      <div className="flex flex-wrap items-center gap-1.5 py-0.5" role="group" aria-label={labels.ux.filters}>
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
        <div className="grid min-w-0 flex-auto grid-cols-2 gap-1.5 lg:hidden">
          {[
            { name: t.region, current: region, options: zonePills },
            { name: t.activity, current: sport, options: sportPills },
          ].map(({ name, current, options }) => (
            <select
              key={name}
              aria-label={name}
              className={cn(pillClass(!!current), "min-w-0 px-2")}
              value={current?.key ?? "all"}
              onChange={(e) => chooseLens(options.find((item) => item.key === e.target.value)?.key ?? "all")}
            >
              <option value="all">{name}</option>
              {options.map((item) => <option key={item.key} value={item.key}>{item.label}</option>)}
            </select>
          ))}
        </div>
        <div className="hidden flex-wrap items-center gap-1.5 lg:flex">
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
      </div>

      <p className="sr-only" role="status" aria-atomic="true">
        {hero ? [activeLensLabel, items.length, hero.beach].join(" · ") : emptyMessage}
      </p>
      {hero && (sport || nearby) && <p className="text-sm text-muted-foreground">{sport ? t.sportOrder : t.distanceOrder}</p>}
      {hero && items.every((item) => item.conditions?.rainy) && (
        <p className="rounded-xl bg-warning px-3 py-2 text-sm font-semibold text-warning-foreground">{t.rainDay}</p>
      )}
      <p role="status" className={cn("text-xs text-muted-foreground", !(geo.state === "error" || nearby) && "sr-only")}>
        {geo.state === "error" ? labels.ux.locationDenied : nearby ? labels.locationNote : ""}
      </p>

      {incomplete && !nearby && lens === "all" && <p className="text-sm font-semibold text-warning-foreground">{labels.incomplete}</p>}

      {waiting ? <p>{t.loading}</p> : !hero ? (
        <div className="rounded-2xl bg-card p-6 text-center card-elevated space-y-3">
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
                {needsEligible && heroRank > 0 && <span>· {fill(t.overall, { n: heroRank })}</span>}
              </span>
              <div className="flex flex-wrap items-center gap-1.5">
                <StatusBadge condition={hero.condition} label={labels.statusShort[hero.condition]} size="sm" />
                {hero.gustWarning && <GustBadge label={labels.gust} size="sm" />}
              </div>
            </div>

            <p className="mt-2 text-sm tabular-nums">
              {labels.collection}: {hero.collectionLabel ?? labels.notAvailable}
              {hero.coverage && " · " + hero.coverage}
            </p>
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

              <div className="shrink-0">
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

            {hero.score != null && (
              <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-white/25 pt-3">
                <span className="font-semibold">{labels.score}</span>
                <span className="font-display text-2xl">{hero.score}<span className="font-sans text-sm">/100</span></span>
              </div>
            )}
            {!needsEligible && advantage && <p className="mt-1 text-sm">{advantage}</p>}
            {hero.conditions && <div className="mt-3.5"><Conditions c={hero.conditions} dark /></div>}
            {hero.sports.length > 0 && (
              <div className="mt-2 flex flex-wrap gap-1.5">
                {hero.sports.slice(0, 2).map((sp) => (
                  <span key={sp} className="rounded-full bg-white/15 px-2 py-0.5 text-[11px] font-bold">
                    {labels.sports[sp].split("/")[0]}
                  </span>
                ))}
              </div>
            )}

            <div className="mt-3 flex flex-wrap items-center justify-between gap-x-2 gap-y-1 border-t border-white/15 pt-2.5 text-xs">
              <Link href={"/pontos/" + hero.id + "#why"} locale={locale} className="focus-on-dark relative z-10 inline-flex min-h-11 items-center text-sm font-bold underline underline-offset-2">
                {fill(t.whyScore, { n: hero.score ?? 0 })}
              </Link>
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
                    className="group relative flex min-w-0 flex-wrap items-center gap-3 rounded-2xl bg-card p-3 card-elevated tap-press"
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
