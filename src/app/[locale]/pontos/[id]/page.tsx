import {
  ArrowRight,
  ChevronDown,
  Cloud,
  CloudRain,
  Droplets,
  Sun,
  Thermometer,
  TriangleAlert,
  Waves,
  Wind,
} from "lucide-react";
import { notFound } from "next/navigation";
import { BackToBeaches } from "@/components/back-to-beaches";
import { Directions } from "@/components/directions";
import { formatDistance } from "@/lib/geo";
import { fill, plural } from "@/lib/format";
import { FreshnessBar } from "@/components/freshness-bar";
import { GuideLinks } from "@/components/guide-links";
import { GUIDE } from "@/lib/guides";
import { Conditions, HowToRead, WindMapLegend } from "@/components/conditions";
import { stormForecast } from "@/server/storm";
import { conditionsFor, rankingAdvantage, windFlow } from "@/server/explain";
import { JsonLd } from "@/components/json-ld";
import { PointMiniMapSlot } from "@/components/point-mini-map-slot";
import { PointStickyBar } from "@/components/point-sticky-bar";
import { ComfortBar, GustBadge, ShorelineBead, StatusBadge } from "@/components/status-badge";
import { Link } from "@/i18n/navigation";
import { pageMetadata, resolveLocale } from "@/lib/page";
import { cn } from "@/lib/utils";
import { fmt, htmlLang, locales } from "@/messages";
import { SITE_URL, scoreContext, usableMarine, formatDate, getRanking, points, traffic, weather, weekday } from "@/server/data";
import { classifySports } from "@/server/marine";
import { comfortScore, weatherComplete, WEIGHTS } from "@/server/score";
import { weatherText } from "@/lib/weather-values";
import { findCleanAlternative, normalizeImaCondition } from "@/server/view-models";

type P = { params: Promise<{ locale: string; id: string }> };
export const dynamicParams = false;
export function generateStaticParams() {
  return locales.flatMap((locale) => points.map((p) => ({ locale, id: String(p.point_id) })));
}

function find(id: string) {
  return getRanking().all.find((r) => String(r.point.point_id) === id);
}

export async function generateMetadata({ params }: P) {
  const { id } = await params;
  const { locale, m } = await resolveLocale(params);
  const r = find(id);
  if (!r) return {};
  return pageMetadata(
    locale,
    "/pontos/" + id,
    r.point.beach_name + " (" + m.point + " " + id + ") — " + m.status[r.sanitary.condition] + " | QualPraia",
    [
      r.sanitary.collection_date && m.collection + " IMA/SC " + formatDate(r.sanitary.collection_date, htmlLang[locale]),
      r.point.reference,
      m.disclaimer,
    ].filter(Boolean).join(" · "),
  );
}

export default async function PointPage({ params }: P) {
  const { id } = await params;
  const { locale, m } = await resolveLocale(params);
  const lang = htmlLang[locale];
  const rank = getRanking();
  const r = rank.all.find((x) => String(x.point.point_id) === id);
  if (!r) notFound();

  const pos = rank.top.findIndex((t) => t.point.point_id === r.point.point_id);
  const tied = pos >= 0 && rank.top.some((other, i) => i !== pos && other.score?.total === r.score?.total);
  const advantage = pos === 0 && !tied ? rankingAdvantage(rank.top, locale) : null;
  const context = scoreContext(r.point, rank.date);
  const lagoonWind = context.lagoon && !context.marineDegraded;
  const wx = weather.points.find((w) => w.point_id === r.point.point_id);
  const sea = usableMarine(r.point.point_id, rank.date);
  const sports = sea && r.day ? classifySports(sea, r.day.wind_mean) : [];
  const corridors = traffic.corridors.filter((c) => c.zones.includes(r.point.zone));
  const siblings = rank.all.filter((x) => x.point.beach_id === r.point.beach_id);
  const cleanAlt = findCleanAlternative(rank, r);
  const url = SITE_URL + "/" + locale + "/pontos/" + id;

  const conditions = conditionsFor(r, rank.date, locale);
  const isPropria = r.sanitary.condition === "PROPRIA";
  const isImpropria = r.sanitary.condition === "IMPROPRIA";

  const historyNormalized = r.sanitary.history.map((h) => ({
    ...h,
    cond: normalizeImaCondition(h.condition),
  }));
  const cleanHistoryCount = historyNormalized.filter((h) => h.cond === "PROPRIA").length;

  return (
    <article className="space-y-5 overflow-x-clip pb-20 lg:pb-6">
      <JsonLd
        data={[
          {
            "@context": "https://schema.org",
            "@type": "Beach",
            name: r.point.beach_name + " — " + m.point + " " + id,
            url,
            description: [
              m.status[r.sanitary.condition],
              r.sanitary.collection_date && m.collection + " IMA/SC " + formatDate(r.sanitary.collection_date, lang),
              r.point.reference,
            ].filter(Boolean).join(" · "),
            geo: { "@type": "GeoCoordinates", latitude: r.point.latitude, longitude: r.point.longitude },
            containedInPlace: { "@type": "City", name: "Florianópolis, SC, BR" },
          },
          {
            "@context": "https://schema.org",
            "@type": "BreadcrumbList",
            itemListElement: [
              { "@type": "ListItem", position: 1, name: "QualPraia", item: SITE_URL + "/" + locale },
              { "@type": "ListItem", position: 2, name: m.allPoints, item: SITE_URL + "/" + locale + "/praias" },
              { "@type": "ListItem", position: 3, name: r.point.beach_name, item: url },
            ],
          },
        ]}
      />

      {/* Compact Top Back & Breadcrumb */}
      <div className="flex items-center justify-between gap-2">
        <BackToBeaches locale={locale} label={m.backToBeaches} />
        <nav aria-label={m.ux.breadcrumb} className="hidden text-xs text-muted-foreground sm:block">
          <Link className="inline-flex min-h-11 items-center underline" href="/" locale={locale}>
            QualPraia
          </Link>{" "}
          /{" "}
          <Link className="inline-flex min-h-11 items-center underline" href="/praias" locale={locale}>
            {m.allPoints}
          </Link>{" "}
          / {r.point.beach_name}
        </nav>
      </div>

      {/* Location Header */}
      <header className="space-y-1">
        <p className="text-sm font-semibold text-muted-foreground">
          {m.zones[r.point.zone]} · {m.point} {id}
        </p>
        <h1 className="text-2xl font-extrabold leading-tight tracking-tight sm:text-3xl">{r.point.beach_name}</h1>
        <p className="text-sm text-muted-foreground">
          <strong className="font-semibold text-foreground">{m.reference}:</strong> {r.point.reference}
        </p>
      </header>

      {/* Desktop 2-Column Split; mobile orders Map right after Verdict & Siblings */}
      <div className="grid min-w-0 gap-5 lg:grid-cols-12 lg:items-start">
        {/* Top Main: Verdict + Rescue + Siblings */}
        <div className="min-w-0 space-y-4 lg:col-span-7">
          {/* A. Verdict Hero Card */}
          <section
            aria-label={m.status[r.sanitary.condition]}
            className={cn(
              "overflow-hidden rounded-2xl card-elevated",
              isPropria ? "bg-card" : isImpropria ? "border border-impropria-border bg-impropria" : "border border-dashed border-stale-border bg-stale",
            )}
          >
            <div
              className={cn(
                "flex flex-wrap items-center justify-between gap-2 px-4 py-3",
                isPropria ? "bg-propria" : "border-b border-current/10",
              )}
            >
              <div className="flex flex-wrap items-center gap-2">
                <StatusBadge condition={r.sanitary.condition} label={m.status[r.sanitary.condition]} />
                {r.gustWarning && <GustBadge label={m.gust} size="sm" />}
              </div>
              {isPropria && pos >= 0 && (
                <span className="font-display rounded-full bg-sun px-3 py-1 text-xs text-sun-foreground">
                  {fmt(m.ranking.overall, { n: pos + 1 })}
                </span>
              )}
            </div>

            <div className="space-y-3 p-4">
              {isPropria && r.score ? (
                <div className="flex items-end justify-between gap-4">
                  <div className="min-w-0 flex-1 space-y-2">
                    <p className="text-xs font-bold text-muted-foreground">{m.score}</p>
                    <a href="#why" className="inline-flex min-h-9 items-center text-sm font-semibold text-primary underline">
                      {fmt(m.ranking.whyScore, { n: r.score.total })}
                    </a>
                    <ComfortBar score={r.score} variant="on-light" size="md" />
                  </div>
                  <div className="shrink-0 text-right">
                    <span className="font-display text-4xl leading-none tabular-nums text-foreground">{r.score.total}</span>
                    <span className="text-sm font-semibold text-muted-foreground">/100</span>
                  </div>
                </div>
              ) : (
                <div className="flex flex-col gap-2 text-foreground">
                  <p className="text-sm font-bold">
                    {isPropria ? m.notAvailable : isImpropria ? m.notScored : m.suspendedNote}
                  </p>
                  <p className="text-sm leading-relaxed">
                    {isPropria ? m.tourist.generic : isImpropria ? m.ux.improperExplain : m.ux.suspendedExplain}
                  </p>
                  {isImpropria && r.sanitary.e_coli != null && r.sanitary.e_coli > 2000 && (
                    <p className="text-sm font-semibold leading-relaxed">
                      {fill(m.ux.improperHigh, {
                        n: formatEcoli(r.sanitary.e_coli_raw ?? r.sanitary.e_coli, lang, m.notAvailable),
                      })}
                    </p>
                  )}
                </div>
              )}

              <dl className="grid grid-cols-2 gap-3 border-t border-border/60 pt-3 text-sm">
                <div className="min-w-0">
                  <dt className="text-xs text-muted-foreground">{m.collection}</dt>
                  <dd className="font-bold tabular-nums">
                    {r.sanitary.collection_date ? (
                      <time dateTime={r.sanitary.collection_date}>{formatDate(r.sanitary.collection_date, lang)}</time>
                    ) : (
                      m.notAvailable
                    )}
                  </dd>
                </div>
                <div className="min-w-0">
                  <dt className="text-xs text-muted-foreground">{m.ecoli}</dt>
                  <dd className="font-bold tabular-nums">{formatEcoli(r.sanitary.e_coli_raw ?? r.sanitary.e_coli, lang, m.notAvailable)}</dd>
                </div>
              </dl>

              <div className="border-t border-border/60 pt-2.5">
                <FreshnessBar locale={locale} m={m} />
              </div>
            </div>
          </section>

          {conditions && (
            <section aria-labelledby="today-conditions" className="space-y-3 rounded-2xl bg-card p-4 card-elevated">
              <h2 id="today-conditions" className="text-lg font-extrabold">{m.tourist.why}</h2>
              <Conditions c={conditions} variant="full" />
              <HowToRead t={m.tourist} locale={locale} />
            </section>
          )}

          {r.score && (
            <section aria-labelledby="why" className="space-y-3 rounded-2xl bg-card p-4 card-elevated">
              <div className="flex items-center justify-between gap-2">
                <h2 id="why" className="scroll-mt-24 text-lg font-extrabold">
                  {m.why}
                </h2>
                <Link href="/metodologia" locale={locale} className="inline-flex min-h-11 items-center text-xs font-semibold text-primary underline">
                  {m.understandFormula}
                </Link>
              </div>

              <p className="text-sm text-muted-foreground">{m.ranking.scale}</p>
              {advantage && <p className="text-sm font-semibold">{advantage}</p>}
              {tied && <p className="text-sm"><strong>{m.ranking.tie}.</strong> {m.ties}</p>}
              <ul className="space-y-2.5">
                {(Object.keys(WEIGHTS) as (keyof typeof WEIGHTS)[]).map((k) => {
                  if (lagoonWind && k === "waves") return null;
                  const combined = lagoonWind && k === "wind";
                  const pct = Math.round((combined ? WEIGHTS.wind + WEIGHTS.waves : WEIGHTS[k]) * 100);
                  const val = r.score![k];
                  return (
                    <li key={k} className="space-y-1">
                      <div className="flex items-baseline justify-between gap-2 text-sm">
                        <span className="min-w-0 flex-1 font-medium text-foreground">
                          {combined ? m.ranking.lagoonWind : m.weights[k]}{" "}
                          <span className="text-xs font-semibold text-muted-foreground">({pct}%)</span>
                        </span>
                        <span className="shrink-0 font-bold tabular-nums text-foreground">{val}/100</span>
                      </div>
                      <div className="h-1 w-full overflow-hidden rounded-full bg-muted">
                        <div style={{ width: `${val}%` }} className="h-full rounded-full bg-primary" />
                      </div>
                    </li>
                  );
                })}
              </ul>
            </section>
          )}

          {/* B. Clean-Alternative Rescue Banner */}
          {cleanAlt && (
            <Link
              href={"/pontos/" + cleanAlt.pointId}
              locale={locale}
              className="flex min-w-0 items-center justify-between gap-3 rounded-2xl border border-propria-border bg-propria/80 p-3.5 text-propria-foreground transition-colors hover:bg-propria tap-press"
            >
              <div className="min-w-0 flex-1 space-y-0.5">
                <p className="text-xs font-bold">
                  {cleanAlt.kind === "same_beach"
                    ? plural(m.plurals.rescue, cleanAlt.cleanCountOnBeach, locale)
                    : m.ux.nearestAlternative}
                </p>
                <p className="break-words text-sm font-extrabold">
                  {cleanAlt.beach} · {m.point} {cleanAlt.pointId}
                  {cleanAlt.score != null ? ` (${cleanAlt.score}/100)` : ""}
                </p>
                <p className="break-words text-xs opacity-90">{cleanAlt.reference}</p>
                <p className="text-xs font-semibold">{fill(m.ux.distance, { d: formatDistance(cleanAlt.distanceKm, locale) })}</p>
              </div>
              <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-propria-solid px-3 py-1.5 text-xs font-bold text-white">
                {m.rescueCta}
                <ArrowRight className="size-3.5" aria-hidden="true" />
              </span>
            </Link>
          )}

          {/* C. Sibling-Point Shoreline Switcher */}
          {siblings.length > 1 && (
            <section aria-labelledby="related" className="space-y-2 rounded-2xl bg-card p-4 card-elevated">
              <h2 id="related" className="scroll-mt-24 text-sm font-bold text-muted-foreground">
                {m.relatedPoints}
              </h2>
              <ul className="grid gap-2 sm:grid-cols-2">
                {siblings.map((x) => {
                  const isCurrent = x.point.point_id === r.point.point_id;
                  return (
                    <li key={x.point.point_id} className="shrink-0">
                      <Link
                        href={"/pontos/" + x.point.point_id}
                        locale={locale}
                        aria-current={isCurrent ? "page" : undefined}
                        className={cn(
                          "flex min-h-11 items-center gap-2 rounded-xl border px-3 py-2 text-sm font-semibold transition-colors tap-press",
                          isCurrent
                            ? "border-primary bg-secondary text-secondary-foreground"
                            : "border-border bg-background hover:bg-accent",
                        )}
                      >
                        <ShorelineBead condition={x.sanitary.condition} size="sm" />
                        <span>
                          {m.point} {x.point.point_id} · {m.statusShort[x.sanitary.condition]}
                          <span className="block text-xs font-normal">
                            {m.collection} · {x.sanitary.collection_date ? formatDate(x.sanitary.collection_date, lang) : m.notAvailable}
                          </span>
                        </span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </section>
          )}
        </div>

        {/* Right Sticky Rail (Street-Level Map Square + Directions + Traffic) */}
        <aside className="min-w-0 space-y-4 lg:sticky lg:top-20 lg:col-span-5 lg:row-span-2">
          <PointMiniMapSlot
            point={{
              id: r.point.point_id,
              beach: r.point.beach_name,
              lat: r.point.latitude,
              lng: r.point.longitude,
              condition: r.sanitary.condition,
              reference: r.point.reference,
            }}
            siblings={siblings.map((s) => ({
              id: s.point.point_id,
              beach: s.point.beach_name,
              lat: s.point.latitude,
              lng: s.point.longitude,
              condition: s.sanitary.condition,
              reference: s.point.reference,
            }))}
            locale={locale}
            windFlow={windFlow([r.point, ...siblings.filter((s) => s.point.point_id !== r.point.point_id).map((s) => s.point)], rank.date)}
            labels={{
              openFullMap: m.openFullMap,
              mapToggle: m.tourist.mapToggle,
              point: m.point,
              statusShort: m.statusShort,
              ux: m.ux,
            }}
          />
          <WindMapLegend t={m.tourist} locale={locale} />

          <section aria-labelledby="go" className="space-y-3 rounded-2xl bg-card p-4 card-elevated">
            <h2 id="go" className="text-lg font-extrabold">
              {m.directions}
            </h2>
            <Directions
              lat={r.point.latitude}
              lng={r.point.longitude}
              labels={{
                waze: m.openWaze,
                gmaps: m.openGmaps,
                useLocation: m.useLocation,
                note: m.locationNote,
                ok: m.locationOk,
              }}
            />
          </section>

          {corridors.length > 0 && (
            <div className="space-y-1.5 rounded-2xl border border-warning-border bg-warning p-4 text-warning-foreground">
              <h3 className="flex items-center gap-1.5 font-bold">
                <TriangleAlert className="size-4 shrink-0" aria-hidden="true" />
                {m.trafficTitle}
              </h3>
              <ul className="space-y-1 text-sm">
                {corridors.map((c) => (
                  <li key={c.id}>
                    <strong>{c.name}:</strong> {c.peaks.map((p) => p.hours).join(" / ")}
                  </li>
                ))}
              </ul>
              <p className="text-xs opacity-90">{m.trafficNote}</p>
            </div>
          )}
        </aside>

        {/* Conditions, history and forecast */}
        <div className="min-w-0 space-y-6 lg:col-span-7">
          {/* D. Today's Conditions (clean hairline-divided cards, zero nested mini-boxes) */}
          {(r.day || sea) && (
            <section aria-labelledby="conditions-today" className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 id="conditions-today" className="text-lg font-extrabold sm:text-xl">
                  {m.todayWeather}
                </h2>
                {sports.length > 0 && (
                  <ul className="flex flex-wrap gap-1.5">
                    {sports.map((k) => (
                      <li key={k} className="rounded-full bg-secondary px-3 py-1 text-xs font-bold text-secondary-foreground">
                        {m.sports[k]}
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                {r.day && (
                  <div className="rounded-2xl bg-card p-4 card-elevated">
                    <div className="flex items-center justify-between pb-3">
                      <span className="inline-flex items-center gap-1.5 text-sm font-bold text-muted-foreground">
                        <Thermometer className="size-4 text-primary" aria-hidden="true" />
                        {m.ranking.maxAir}
                      </span>
                      <span className="font-display text-2xl tabular-nums text-foreground">
                        {weatherText(r.day.temp_max, "°C", m.notAvailable)}
                      </span>
                    </div>
                    <dl className="divide-y divide-border/60 border-t border-border/60 text-sm tabular-nums">
                      <div className="flex items-center justify-between gap-2 py-2">
                        <dt className="text-muted-foreground">{m.ranking.meanFeels}</dt>
                        <dd className="font-bold">{weatherText(r.day.apparent_mean, "°C", m.notAvailable)}</dd>
                      </div>
                      <div className="flex items-center justify-between py-2">
                        <dt className="inline-flex items-center gap-1.5 text-muted-foreground">
                          <Wind className="size-3.5" aria-hidden="true" />
                          {m.wind}
                        </dt>
                        <dd className="font-bold">
                          {weatherText(r.day.wind_mean, " km/h", m.notAvailable)}{" "}
                          <span className="font-normal text-muted-foreground">({m.gusts} {weatherText(r.day.gust_max, "", m.notAvailable)})</span>
                        </dd>
                      </div>
                      <div className="flex items-center justify-between py-2">
                        <dt className="inline-flex items-center gap-1.5 text-muted-foreground">
                          <CloudRain className="size-3.5" aria-hidden="true" />
                          {m.rain}
                        </dt>
                        <dd className="font-bold">
                          {r.day.precip_prob_max}% · {r.day.precip_sum} mm
                        </dd>
                      </div>
                      <div className="flex items-center justify-between py-2">
                        <dt className="inline-flex items-center gap-1.5 text-muted-foreground">
                          <Cloud className="size-3.5" aria-hidden="true" />
                          {m.clouds}
                        </dt>
                        <dd className="font-bold">{r.day.cloud_mean}%</dd>
                      </div>
                      <div className="flex items-center justify-between pt-2">
                        <dt className="inline-flex items-center gap-1.5 text-muted-foreground">
                          <Sun className="size-3.5" aria-hidden="true" />
                          {m.uv}
                        </dt>
                        <dd className="font-bold">{r.day.uv_max}</dd>
                      </div>
                    </dl>
                  </div>
                )}

                {sea && (
                  <div className="rounded-2xl bg-card p-4 card-elevated">
                    <div className="flex items-center justify-between pb-3">
                      <span className="inline-flex items-center gap-1.5 text-sm font-bold text-muted-foreground">
                        <Waves className="size-4 text-primary" aria-hidden="true" />
                        {m.seaSports}
                      </span>
                      {sea.sea_temp != null && (
                        <span className="font-display text-xl tabular-nums text-foreground">{sea.sea_temp}°C</span>
                      )}
                    </div>
                    <dl className="divide-y divide-border/60 border-t border-border/60 text-sm tabular-nums">
                      <div className="flex items-center justify-between py-2">
                        <dt className="text-muted-foreground">{m.waves}</dt>
                        <dd className="font-bold">
                          {sea.wave_max} m · {sea.wave_period_max} s
                        </dd>
                      </div>
                      <div className="flex items-center justify-between py-2">
                        <dt className="text-muted-foreground">{m.swell}</dt>
                        <dd className="font-bold">
                          {sea.swell_max} m · {sea.swell_dir != null ? sea.swell_dir + "°" : m.notAvailable}
                        </dd>
                      </div>
                      <div className="flex items-start justify-between gap-2 py-2">
                        <dt className="shrink-0 text-muted-foreground">{m.tideHigh}</dt>
                        <dd className="text-right text-xs font-semibold">
                          {sea.tide_high.map((t) => `${t.time} (${t.height}m)`).join(" · ") || m.notAvailable}
                        </dd>
                      </div>
                      <div className="flex items-start justify-between gap-2 pt-2">
                        <dt className="shrink-0 text-muted-foreground">{m.tideLow}</dt>
                        <dd className="text-right text-xs font-semibold">
                          {sea.tide_low.map((t) => `${t.time} (${t.height}m)`).join(" · ") || m.notAvailable}
                        </dd>
                      </div>
                    </dl>
                    {sports.length === 0 && <p className="mt-2 text-xs text-muted-foreground">{m.sportsNone}</p>}
                    <p className="mt-2 text-[11px] text-muted-foreground">{m.tideNote}</p>
                  </div>
                )}
              </div>
            </section>
          )}

          <GuideLinks
            locale={locale}
            title={m.tourist.pointGuides}
            slugs={[
              ...(isPropria ? [] : [GUIDE.ima]),
              ...(r.day && (r.day.precip_sum >= 2 || r.day.precip_prob_max >= 70 || r.day.cloud_mean >= 80) ? [GUIDE.rain] : []),
              GUIDE.wind,
              GUIDE.where,
              ...(isPropria ? [GUIDE.ima] : []),
              GUIDE.safety,
              GUIDE.temp,
              ...(sports.length ? [GUIDE.sports] : []),
            ]}
          />

          {/* F. 5-Sample Sanitary History */}
          {historyNormalized.length > 0 && (
            <section aria-labelledby="hist" className="space-y-3 rounded-2xl bg-card p-4 card-elevated">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 id="hist" className="text-lg font-extrabold">
                  {m.history}
                </h2>
                <span className="text-xs font-bold text-muted-foreground tabular-nums">
                  {fmt(m.historySummary, { p: cleanHistoryCount, n: historyNormalized.length })}
                </span>
              </div>

              <div className="flex items-center gap-2" aria-hidden="true">
                {historyNormalized.map((h) => (
                  <div key={h.date} className="flex items-center gap-2">
                    <ShorelineBead condition={h.cond} size="md" />
                    <span className="h-px w-4 bg-border last:hidden" />
                  </div>
                ))}
              </div>

              <ul className="divide-y divide-border/60">
                {historyNormalized.map((h) => (
                  <li key={h.date} className="flex flex-wrap items-center justify-between gap-2 py-2.5 text-sm">
                    <div className="flex items-center gap-2.5">
                      <time dateTime={h.date} className="font-semibold tabular-nums">
                        {formatDate(h.date, lang)}
                      </time>
                      <StatusBadge condition={h.cond} label={m.statusShort[h.cond]} size="sm" />
                    </div>
                    <div className="flex items-center gap-2 text-xs font-semibold text-muted-foreground tabular-nums">
                      {h.rain && h.rain.toLowerCase() !== "não" && h.rain !== "-" && (
                        <Droplets className="size-3.5 text-primary" aria-hidden="true" />
                      )}
                      <span>E. coli: {h.e_coli_raw ?? h.e_coli ?? m.notAvailable}</span>
                    </div>
                  </li>
                ))}
              </ul>
              <p className="text-xs text-muted-foreground">{m.historyNote}</p>
            </section>
          )}

          {/* G. Mobile-First Expandable 5-Day Forecast */}
          {wx && (
            <section aria-labelledby="fc" className="space-y-2.5">
              <div>
                <h2 id="fc" className="text-lg font-extrabold sm:text-xl">
                  {m.forecast}
                </h2>
                <p className="text-sm font-medium text-muted-foreground">
                  {m.forecastGuardrail}{" "}
                  {isPropria && r.sanitary.collection_date && fmt(m.ranking.forecastSample, { date: formatDate(r.sanitary.collection_date, lang) })}
                </p>
              </div>

              <div className="space-y-2">
                {wx.days.map((d, idx) => {
                  const dayScore = isPropria && weatherComplete(d)
                    ? comfortScore(
                        d,
                        r.sanitary.e_coli,
                        r.sanitary.history.map((h) => h.e_coli),
                        scoreContext(r.point, d.date),
                      ).total
                    : null;
                  const storm = stormForecast(d, locale);
                  const daySea = usableMarine(r.point.point_id, d.date);

                  return (
                    <details
                      key={d.date}
                      open={idx === 0}
                      className="group overflow-hidden rounded-2xl bg-card card-elevated"
                    >
                      <summary className="grid min-h-12 cursor-pointer list-none grid-cols-[auto_1fr_auto] items-center gap-2 px-3.5 py-2.5 text-sm hover:bg-accent/40">
                        <span className="min-w-20 font-bold capitalize text-foreground">
                          <time dateTime={d.date}>{weekday(d.date, lang)}</time>
                        </span>
                        <span className="flex flex-wrap items-center justify-end gap-x-2.5 gap-y-1 text-xs font-semibold text-muted-foreground tabular-nums">
                          <span className="inline-flex items-center gap-1" title={m.ranking.meanFeels}>
                            <Thermometer className="size-3.5" aria-hidden="true" />
                            <span className="sr-only">{m.ranking.meanFeels}: </span>
                            {weatherText(d.apparent_mean, "°C", m.notAvailable)}
                          </span>
                          <span className="inline-flex items-center gap-1" title={m.ux.rainChance}>
                            <CloudRain className="size-3.5" aria-hidden="true" />
                            <span className="sr-only">{m.ux.rainChance}: </span>
                            {d.precip_prob_max}%
                          </span>
                          <span className="inline-flex items-center gap-1" title={m.wind}>
                            <Wind className="size-3.5" aria-hidden="true" />
                            <span className="sr-only">{m.wind}: </span>
                            {weatherText(d.wind_mean, " km/h", m.notAvailable)}
                          </span>
                        </span>
                        <span className="flex items-center gap-1.5">
                          {dayScore != null && (
                            <span className="font-display rounded-full bg-secondary px-2 py-0.5 text-xs text-secondary-foreground tabular-nums" title={m.score}>
                              <span className="sr-only">{m.score}: </span>
                              {dayScore}
                            </span>
                          )}
                          <ChevronDown className="size-4 text-muted-foreground transition-transform duration-200 ease-(--ease-out) group-open:rotate-180" aria-hidden="true" />
                        </span>
                        {storm && (
                          <span className="col-span-full flex items-start gap-1.5 rounded-lg bg-warning p-2 font-bold text-warning-foreground">
                            <TriangleAlert className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
                            {storm}
                          </span>
                        )}
                      </summary>

                      <dl className="grid grid-cols-2 gap-2 border-t border-border/60 bg-background/50 px-3.5 py-3 text-xs tabular-nums sm:grid-cols-4">
                        <div>
                          <dt className="text-muted-foreground">{m.gusts}</dt>
                          <dd className="font-bold">{weatherText(d.gust_max, " km/h", m.notAvailable)}</dd>
                        </div>
                        <div>
                          <dt className="text-muted-foreground">{m.rain} · {m.ux.rainChance}</dt>
                          <dd className="font-bold">
                            {d.precip_sum} mm · {d.precip_prob_max}%
                          </dd>
                        </div>
                        <div>
                          <dt className="text-muted-foreground">{m.clouds}</dt>
                          <dd className="font-bold">{d.cloud_mean}%</dd>
                        </div>
                        <div>
                          <dt className="text-muted-foreground">{m.uv}</dt>
                          <dd className="font-bold">{d.uv_max}</dd>
                        </div>
                        {daySea && (
                          <div className="col-span-2 sm:col-span-4">
                            <dt className="text-muted-foreground">{m.waves}</dt>
                            <dd className="font-bold">
                              {daySea.wave_max} m · {daySea.wave_period_max} s
                            </dd>
                          </div>
                        )}
                      </dl>
                    </details>
                  );
                })}
              </div>

              <p className="text-xs text-muted-foreground">
                {m.grid} ({wx.grid_latitude}, {wx.grid_longitude})
              </p>
            </section>
          )}
        </div>
      </div>

      {/* Mobile Sticky Bottom Thumb Bar */}
      <PointStickyBar
        lat={r.point.latitude}
        lng={r.point.longitude}
        isSuitable={isPropria}
        rescuePointId={cleanAlt?.pointId ?? null}
        locale={locale}
        labels={{
          waze: m.openWaze,
          gmaps: m.openGmaps,
          useLocation: m.useLocation,
          rescueCta: m.rescueCta,
          routesAnyway: m.routesAnyway,
        }}
      />
    </article>
  );
}

function formatEcoli(value: string | number | null | undefined, lang: string, fallback: string): string {
  if (value == null) return fallback;
  const text = String(value);
  if (/^\d+$/.test(text)) return new Intl.NumberFormat(lang).format(Number(text));
  return text;
}
