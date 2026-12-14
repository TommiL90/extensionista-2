import { AdSlot } from "@/components/ad-slot";
import { BeachExplorer } from "@/components/beach-explorer";
import { FreshnessBar } from "@/components/freshness-bar";
import { JsonLd } from "@/components/json-ld";
import { TopCard } from "@/components/point-card";
import { posts } from "@/content/posts";
import { Link } from "@/i18n/navigation";
import { SITE_URL, collectionDates, formatDate, getRanking, ima, weather } from "@/server/data";
import { explorerData } from "@/server/explorer";
import { pageMetadata, resolveLocale, type LocaleParams } from "@/lib/page";
import { fmt, htmlLang } from "@/messages";

export async function generateMetadata({ params }: LocaleParams) {
  const { locale, m } = await resolveLocale(params);
  return pageMetadata(locale, "", m.metaTitle, m.metaDescription);
}

export default async function Home({ params }: LocaleParams) {
  const { locale, m } = await resolveLocale(params);
  const lang = htmlLang[locale];
  const rank = getRanking();
  const { points, labels } = explorerData(rank, m, locale);
  const c = collectionDates();
  const coverage = c ? (c.from === c.to ? c.from : c.from + "/" + c.to) : ima.report_date;
  const answer = fmt(m.answer, { date: formatDate(rank.date, lang), list: rank.top.map((t) => t.point.beach_name).join(", ") });
  return (
    <div className="space-y-10">
      <JsonLd data={[
        { "@context": "https://schema.org", "@type": "WebSite", name: "QualPraia", url: SITE_URL + "/" + locale, inLanguage: lang, description: m.metaDescription, publisher: { "@type": "Organization", name: "QualPraia", url: SITE_URL, logo: SITE_URL + "/brand/logo-icon.svg", sameAs: ["https://github.com/TommiL90/extensionista-2"] } },
        { "@context": "https://schema.org", "@type": "WebPage", name: m.top5Title, dateModified: weather.fetched_at, inLanguage: lang, about: { "@type": "Place", name: "Florianópolis, SC, Brasil" } },
        { "@context": "https://schema.org", "@type": "ItemList", name: m.top5Title, itemListOrder: "https://schema.org/ItemListOrderDescending", numberOfItems: rank.top.length, itemListElement: rank.top.map((t, i) => ({ "@type": "ListItem", position: i + 1, name: t.point.beach_name + " (" + m.point + " " + t.point.point_id + ")", url: SITE_URL + "/" + locale + "/pontos/" + t.point.point_id })) },
        { "@context": "https://schema.org", "@type": "Dataset", name: "QualPraia — balneabilidade IMA/SC + previsão Open-Meteo (Florianópolis)", description: m.methodText, creator: [{ "@type": "Organization", name: "IMA/SC" }, { "@type": "Organization", name: "QualPraia" }], temporalCoverage: coverage, license: "https://creativecommons.org/licenses/by/4.0/", distribution: [{ "@type": "DataDownload", encodingFormat: "application/json", contentUrl: SITE_URL + "/data/pontos.json" }, { "@type": "DataDownload", encodingFormat: "application/json", contentUrl: SITE_URL + "/data/top5.json" }] },
      ]} />
      <section aria-labelledby="hero" className="space-y-3">
        <h1 id="hero" className="text-4xl font-extrabold leading-[1.05] tracking-tight sm:text-5xl">{m.tagline}</h1>
        <p className="max-w-prose text-lg">{m.subtitle}</p>
        <p className="text-sm font-medium"><time dateTime={rank.date}>{formatDate(rank.date, lang)}</time> · Florianópolis/SC</p>
        <FreshnessBar locale={locale} m={m} />
      </section>
      <section aria-labelledby="top5" className="space-y-3">
        <h2 id="top5" className="text-2xl font-extrabold">{m.top5Title}</h2>
        <p className="max-w-prose">{answer}</p>
        <p className="text-sm text-muted-foreground">{fmt(m.pointsCount, { n: rank.all.length, p: rank.all.filter((r) => r.sanitary.condition === "PROPRIA").length, i: rank.all.filter((r) => r.sanitary.condition === "IMPROPRIA").length })} · IMA/SC nº {ima.report_number} ({formatDate(ima.report_date, lang)})</p>
        {rank.incomplete && <p className="text-sm font-semibold">{m.incomplete}</p>}
        <ol className="grid gap-3 md:grid-cols-2 lg:grid-cols-1">
          {rank.top.map((r, i) => (<TopCard key={r.point.point_id} r={r} rank={i + 1} locale={locale} m={m} />))}
        </ol>
        <p className="text-sm text-muted-foreground">{m.grid} <Link className="underline" href="/metodologia" locale={locale}>{m.nav.method}</Link></p>
      </section>
      <section aria-labelledby="todas" className="space-y-3">
        <h2 id="todas" className="text-2xl font-extrabold">{m.allPoints}</h2>
        <BeachExplorer points={points} labels={labels} locale={locale} />
      </section>
      <AdSlot label={m.ad} placeholder={m.adPlaceholder} cta={m.adCta} message={m.adMessage} />
      <section aria-labelledby="editorial" className="space-y-3">
        <h2 id="editorial" className="text-2xl font-extrabold">{m.blogTitle} · {m.nav.reco}</h2>
        <ul className="grid gap-3 md:grid-cols-2">
          {posts.map((p) => (
            <li key={p.slug} className="rounded-2xl border bg-card p-4 transition-transform hover:-translate-y-0.5">
              <p className="text-xs font-bold uppercase text-muted-foreground">{p.kind === "blog" ? m.blogTitle : m.nav.reco}{p.sample ? " · " + m.sample : ""}</p>
              <h3 className="mt-1 text-lg font-bold"><Link href={(p.kind === "blog" ? "/blog/" : "/recomendacoes/") + p.slug} locale={locale}>{p.t[locale].title}</Link></h3>
              <p className="text-sm">{p.t[locale].summary}</p>
            </li>
          ))}
        </ul>
      </section>
      <p className="rounded-2xl bg-secondary p-4 text-secondary-foreground"><Link className="font-semibold underline" href="/feedback" locale={locale}>{m.feedbackCta}</Link></p>
    </div>
  );
}
