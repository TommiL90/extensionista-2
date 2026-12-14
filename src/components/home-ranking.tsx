"use client";
import { ChevronRight, CloudRain, Navigation, Thermometer, Waves, Wind } from "lucide-react";
import { useMemo, useState } from "react";
import { Link } from "@/i18n/navigation";
import { gmapsUrl } from "@/lib/links";
import type { Zone } from "@/lib/types";
import { cn } from "@/lib/utils";
import type { Locale } from "@/messages";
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

  const items = useMemo(() => pickTop5ForLens(top5, eligible, lens), [top5, eligible, lens]);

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
    lens === "all"
      ? labels.bestToday
      : lens === "surf" || lens === "kite" || lens === "sup"
        ? labels.sports[lens].split("/")[0]
        : labels.zones[lens];

  return (
    <div className="min-w-0 space-y-3">
      {/* Quick Lens Pill Rail */}
      <div className="-mx-4 flex items-center gap-1.5 overflow-x-auto px-4 py-0.5 no-scrollbar" role="group" aria-label="Filters">
        <button type="button" aria-pressed={lens === "all"} onClick={() => setLens("all")} className={pillClass(lens === "all")}>
          {labels.lensAll}
        </button>
        {sportPills.map((s) => (
          <button key={s.key} type="button" aria-pressed={lens === s.key} onClick={() => setLens(s.key)} className={pillClass(lens === s.key)}>
            {s.label}
          </button>
        ))}
        <span className="mx-0.5 h-5 w-px shrink-0 bg-border" aria-hidden="true" />
        {zonePills.map((z) => (
          <button key={z.key} type="button" aria-pressed={lens === z.key} onClick={() => setLens(z.key)} className={pillClass(lens === z.key)}>
            {z.label}
          </button>
        ))}
      </div>

      {incomplete && lens === "all" && <p className="text-sm font-semibold text-warning-foreground">{labels.incomplete}</p>}

      {!hero ? (
        <div className="rounded-2xl bg-card p-6 text-center card-elevated space-y-3">
          <p className="font-semibold text-foreground">{labels.noLensResults}</p>
          <button
            type="button"
            onClick={() => setLens("all")}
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
                  <Link href={"/pontos/" + hero.id} locale={locale} className="after:absolute after:inset-0 focus-visible:outline-none">
                    {hero.beach}
                  </Link>
                </h2>
                <p className="text-xs font-medium text-primary-foreground/85 sm:text-sm">
                  {labels.point} {hero.id} · {labels.zones[hero.zone]}
                </p>
                {hero.reference && (
                  <p className="truncate text-xs text-primary-foreground/75">{hero.reference}</p>
                )}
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

            <div className="mt-3 flex items-center justify-between gap-2 border-t border-white/15 pt-2.5 text-xs">
              <span className="text-primary-foreground/80">
                {labels.collection}: {hero.collectionLabel ?? "—"}
              </span>
              <div className="flex items-center gap-3">
                <a
                  href={gmapsUrl(hero.lat, hero.lng)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="relative z-10 inline-flex min-h-9 items-center gap-1 rounded-full bg-white/15 px-3 font-semibold text-white hover:bg-white/25"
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
              <h2 className="text-sm font-bold text-muted-foreground">{labels.alsoGreat}</h2>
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
                        <h3 className="truncate text-base font-bold leading-snug text-foreground">
                          <Link href={"/pontos/" + r.id} locale={locale} className="after:absolute after:inset-0 focus-visible:outline-none">
                            {r.beach}
                          </Link>
                        </h3>
                      </div>

                      <p className="truncate text-xs text-muted-foreground">
                        {labels.zones[r.zone]} · {labels.point} {r.id}
                        {r.reference ? ` · ${r.reference}` : ""}
                      </p>

                      <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-muted-foreground tabular-nums">
                        <StatusBadge condition={r.condition} label={labels.statusShort[r.condition]} size="sm" />
                        {r.gustWarning && <GustBadge label={labels.gust} size="sm" />}
                        {r.tempMax != null && <span>{r.tempMax}°</span>}
                        {r.windMean != null && <span>{r.windMean} km/h</span>}
                        {r.waveMax != null && <span>{r.waveMax}m</span>}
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
