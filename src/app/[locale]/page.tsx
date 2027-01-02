import { feedbackUrl } from "@/lib/safe-url";
import { ArrowRight, Map as MapIcon } from "lucide-react";
import { AdSlot } from "@/components/ad-slot";
import { EditorialCard } from "@/components/editorial-media";
import { FreshnessBar } from "@/components/freshness-bar";
import { HomeRanking } from "@/components/home-ranking";
import { JsonLd } from "@/components/json-ld";
import { ShorelineBead } from "@/components/status-badge";
import { posts } from "@/content/posts";
import { Link } from "@/i18n/navigation";
import { pageMetadata, resolveLocale, type LocaleParams } from "@/lib/page";
import { fmt, htmlLang } from "@/messages";
import { plural } from "@/lib/format";
import { SITE_URL, collectionDates, formatDate, getRanking, ima, weather } from "@/server/data";
import { buildHomeData } from "@/server/view-models";
import { islandWind, rankingAdvantage, windFlow } from "@/server/explain";
import { HowToRead, WindArrow, WindMapLegend } from "@/components/conditions";
import { HomeWindMap } from "@/components/home-wind-map";

export async function generateMetadata({ params }: LocaleParams) {
  const { locale, m } = await resolveLocale(params);
  return pageMetadata(locale, "", m.metaTitle, m.metaDescription);
}

export default async function Home({ params }: LocaleParams) {
  const { locale, m } = await resolveLocale(params);
  const lang = htmlLang[locale];
  const rank = getRanking();
  const homeData = buildHomeData(rank, locale);
  const wind = islandWind(rank.date, locale);
  const c = collectionDates();
  const coverage = c ? (c.from === c.to ? c.from : c.from + "/" + c.to) : ima.report_date;
  const answer = fmt(m.answer, { date: formatDate(rank.date, lang), list: rank.top.map((t) => t.point.beach_name).join(", ") });

  return (
    <div className="space-y-6 overflow-x-clip sm:space-y-8">
      <JsonLd
        data={[
          {
            "@context": "https://schema.org",
            "@type": "WebSite",
            name: "QualPraia",
            url: SITE_URL + "/" + locale,
            inLanguage: lang,
            description: m.metaDescription,
            publisher: {
              "@type": "Organization",
              name: "QualPraia",
              url: SITE_URL,
              logo: SITE_URL + "/brand/logo-icon.svg",
              sameAs: ["https://github.com/TommiL90/extensionista-2"],
            },
          },
          {
            "@context": "https://schema.org",
            "@type": "WebPage",
            name: m.top5Title,
            dateModified: weather.fetched_at,
            inLanguage: lang,
            about: { "@type": "Place", name: "Florianópolis, SC, Brasil" },
          },
          {
            "@context": "https://schema.org",
            "@type": "ItemList",
            name: m.top5Title,
            itemListOrder: "https://schema.org/ItemListOrderDescending",
            numberOfItems: rank.top.length,
            itemListElement: rank.top.map((t, i) => ({
              "@type": "ListItem",
              position: i + 1,
              name: t.point.beach_name + " (" + m.point + " " + t.point.point_id + ")",
              url: SITE_URL + "/" + locale + "/pontos/" + t.point.point_id,
            })),
          },
          {
            "@context": "https://schema.org",
            "@type": "Dataset",
            name: "QualPraia — balneabilidade IMA/SC + previsão Open-Meteo (Florianópolis)",
            description: m.methodText,
            creator: [
              { "@type": "Organization", name: "IMA/SC" },
              { "@type": "Organization", name: "QualPraia" },
            ],
            temporalCoverage: coverage,
            license: "https://creativecommons.org/licenses/by/4.0/",
            distribution: [
              { "@type": "DataDownload", encodingFormat: "application/json", contentUrl: SITE_URL + "/data/pontos.json" },
              { "@type": "DataDownload", encodingFormat: "application/json", contentUrl: SITE_URL + "/data/top5.json" },
            ],
          },
        ]}
      />

      {/* Compact Above-the-Fold Masthead + Focal Top 5 */}
      <div className="space-y-2.5 sm:space-y-4">
        <section aria-labelledby="hero" className="space-y-1.5 sm:space-y-2">
          <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5">
            <h1 id="hero" className="text-[22px] font-extrabold leading-tight tracking-tight sm:text-3xl">
              {m.tagline}
            </h1>
            <span className="text-xs font-semibold text-muted-foreground tabular-nums">
              <time dateTime={rank.date}>{formatDate(rank.date, lang)}</time>
            </span>
          </div>

          <div className="inline-flex max-w-full flex-wrap items-center gap-px overflow-hidden rounded-2xl bg-border/60 text-xs card-elevated sm:rounded-full">
            <Link
              href="/praias?status=PROPRIA"
              locale={locale}
              className="inline-flex min-h-11 flex-auto items-center justify-center gap-1 bg-card px-2 py-1 font-semibold text-propria-foreground tabular-nums transition-colors hover:bg-accent active:bg-accent sm:flex-none sm:px-3"
            >
              <ShorelineBead condition="PROPRIA" size="xs" />
              {plural(m.plurals.proper, homeData.counts.propria, locale)}
            </Link>
            <Link
              href="/praias?status=IMPROPRIA"
              locale={locale}
              className="inline-flex min-h-11 flex-auto items-center justify-center gap-1 bg-card px-2 py-1 font-semibold text-impropria-foreground tabular-nums transition-colors hover:bg-accent active:bg-accent sm:flex-none sm:px-3"
            >
              <ShorelineBead condition="IMPROPRIA" size="xs" />
              {plural(m.plurals.improper, homeData.counts.impropria, locale)}
            </Link>
            {homeData.counts.suspenso > 0 && (
              <Link
                href="/praias?status=SUSPENSO"
                locale={locale}
                className="inline-flex min-h-11 flex-auto items-center justify-center gap-1 bg-card px-2 py-1 font-semibold text-stale-foreground tabular-nums transition-colors hover:bg-accent active:bg-accent sm:flex-none sm:px-3"
              >
                <ShorelineBead condition="SUSPENSO" size="xs" />
                {plural(m.plurals.suspended, homeData.counts.suspenso, locale)}
              </Link>
            )}
          </div>

          <FreshnessBar locale={locale} m={m} />
        </section>

        {/* Focal Top 5 with Quick Sport/Zone Lenses */}
        <section aria-labelledby="top5" className="space-y-3">
        <h2 id="top5" className="sr-only">
          {m.top5Title}
        </h2>
        <HomeRanking
          top5={homeData.top5}
          advantage={rankingAdvantage(rank.top, locale)}
          summary={answer}
          incomplete={rank.incomplete}
          locale={locale}
          labels={{
            ranking: m.ranking,
            lensAll: m.lensAll,
            bestToday: m.bestToday,
            alsoGreat: m.alsoGreat,
            routesShort: m.routesShort,
            seeDetails: m.seeDetails,
            collection: m.collection,
            point: m.point,
            score: m.score,
            gust: m.gust,
            noLensResults: m.noLensResults,
            resetLens: m.resetLens,
            incomplete: m.incomplete,
            mapPinAria: m.mapPinAria,
            statusShort: m.statusShort,
            zones: m.zones,
            sports: m.sports,
            ux: m.ux,
            locationNote: m.locationNote,
            notAvailable: m.notAvailable,
          }}
        />
        <HowToRead t={m.tourist} locale={locale} />
          <p className="text-xs leading-relaxed text-muted-foreground sm:text-sm">
            {m.grid}{" "}
            <Link className="inline-flex min-h-11 items-center underline" href="/metodologia" locale={locale}>
              {m.nav.method}
            </Link>
          </p>
        </section>
      </div>

      {/* Primary Explore All 85 Points CTA */}
      <section>
        <Link
          href="/praias"
          locale={locale}
          className="flex min-h-14 items-center justify-between gap-3 rounded-2xl bg-secondary px-4 py-3.5 font-bold text-secondary-foreground transition-colors hover:bg-accent tap-press"
        >
          <span className="inline-flex items-center gap-2.5 text-sm sm:text-base">
            <MapIcon className="size-5 shrink-0 text-primary" aria-hidden="true" />
            {fmt(m.exploreAllCta, { n: homeData.counts.total })}
          </span>
          <ArrowRight className="size-5 shrink-0" aria-hidden="true" />
        </Link>
      </section>

      {wind && (
        <section aria-labelledby="home-wind" className="space-y-3">
          <h2 id="home-wind" className="text-lg font-extrabold sm:text-xl">{m.tourist.homeWind}</h2>
          <div className="flex items-center gap-3 rounded-2xl bg-card p-4 card-elevated">
            {wind.arrow != null && <WindArrow to={wind.arrow} className="size-12 text-primary" />}
            <div className="min-w-0">
              <p className="text-base font-bold sm:text-lg">{wind.direction} <span className="whitespace-nowrap">· {wind.speed}</span></p>
              <p className="text-xs text-muted-foreground">{m.tourist.homeWindNote}</p>
              {wind.compass && <p className="text-[11px] text-muted-foreground">{wind.compass}</p>}
            </div>
          </div>
          <HomeWindMap locale={locale} windFlow={windFlow(rank.all.map((r) => r.point), rank.date)} showLabel={m.ux.mapShow} loadingLabel={m.ux.mapLoading} />
          <WindMapLegend t={m.tourist} locale={locale} />
        </section>
      )}

      {/* 4-Zone Island Pulse — unified surface, zero KPI box grid */}
      <section aria-labelledby="zones-pulse" className="space-y-2.5">
        <h2 id="zones-pulse" className="text-lg font-extrabold sm:text-xl">
          {m.zonesTitle}
        </h2>
        <div className="grid grid-cols-2 gap-px overflow-hidden rounded-2xl bg-border/60 card-elevated sm:grid-cols-4">
          {homeData.zones.map((z) => {
            const pPct = z.total ? (z.propria / z.total) * 100 : 0;
            const iPct = z.total ? (z.impropria / z.total) * 100 : 0;
            return (
              <Link
                key={z.zone}
                href={"/praias?zone=" + z.zone}
                locale={locale}
                className="flex flex-col justify-between gap-2 bg-card p-3.5 transition-colors hover:bg-accent/60 active:bg-accent"
              >
                <div className="space-y-0.5">
                  <p className="text-sm font-bold text-foreground">{m.zones[z.zone]}</p>
                  <p className="text-xs font-semibold text-propria-foreground tabular-nums">
                    {plural(m.plurals.ratio, z.propria, locale, { p: z.propria, n: z.total })}
                  </p>
                </div>
                <div className="flex h-1 w-full overflow-hidden rounded-full bg-stale">
                  <div style={{ width: `${pPct}%` }} className="h-full bg-propria-solid" />
                  <div style={{ width: `${iPct}%` }} className="h-full bg-impropria-solid" />
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      <AdSlot label={m.ad} placeholder={m.adPlaceholder} cta={m.adCta} message={m.adMessage} />

      {/* Editorial Guides with Real Floripa Photography */}
      <section aria-labelledby="editorial" className="space-y-3">
        <h2 id="editorial" className="text-lg font-extrabold sm:text-xl">
          {m.tourist.guides}
        </h2>
        <div className="grid gap-4 md:grid-cols-3">
          {posts.slice(0, 3).map((p) => (
            <EditorialCard key={p.slug} post={p} locale={locale} m={m} columns={3} />
          ))}
        </div>
        <ul className="grid gap-x-4 sm:grid-cols-2">
          {posts.slice(3).filter((p) => p.kind === "blog").map((p) => (
            <li key={p.slug}>
              <Link href={"/blog/" + p.slug} locale={locale} className="flex min-h-11 items-center py-1 text-sm font-semibold text-primary underline-offset-2 hover:underline">
                {p.t[locale].title}
              </Link>
            </li>
          ))}
        </ul>
        <Link href="/blog" locale={locale} className="inline-flex min-h-11 items-center font-semibold text-primary underline">{m.tourist.allGuides}</Link>
      </section>

      {feedbackUrl && (
        <Link
          href="/feedback"
          locale={locale}
          className="inline-flex min-h-11 items-center rounded-xl bg-secondary px-4 font-semibold text-secondary-foreground underline"
        >
          {m.feedbackCta}
        </Link>
      )}
    </div>
  );
}
