import { formatEditorialDate } from "@/lib/format";
import { Fragment } from "react";
import { notFound } from "next/navigation";
import { AdSlot } from "@/components/ad-slot";
import { EditorialFigure } from "@/components/editorial-media";
import { JsonLd } from "@/components/json-ld";
import { StatusBadge } from "@/components/status-badge";
import { posts } from "@/content/posts";
import { Link } from "@/i18n/navigation";
import { pageMetadata, resolveLocale } from "@/lib/page";
import { htmlLang, locales, type Locale } from "@/messages";
import { SITE_URL, getRanking } from "@/server/data";

type P = { params: Promise<{ locale: string; slug: string }> };
const list = posts.filter((p) => p.kind === "blog");
export const dynamicParams = false;
export function generateStaticParams() {
  return locales.flatMap((locale) => list.map((p) => ({ locale, slug: p.slug })));
}

export async function generateMetadata({ params }: P) {
  const { slug } = await params;
  const { locale } = await resolveLocale(params);
  const p = list.find((x) => x.slug === slug);
  if (!p) return {};
  return pageMetadata(locale, "/blog/" + slug, p.t[locale].title + " — QualPraia", p.t[locale].summary, {
    image: p.image.src,
    width: p.image.width,
    height: p.image.height,
    alt: p.image.alt[locale],
    published: p.date,
    modified: p.updated ?? p.date,
  });
}

const plain = (s: string) => s.replace(/\[([^\]]+)\]\(([^)]+)\)/g, "$1");

function RichText({ text, locale }: { text: string; locale: Locale }) {
  const parts = text.split(/(\[[^\]]+\]\(\/[^)]+\))/g);
  return (
    <p>
      {parts.map((part, i) => {
        const match = /^\[([^\]]+)\]\((\/[^)]+)\)$/.exec(part);
        return match ? (
          <Link key={i} href={match[2]} locale={locale} className="font-medium text-primary underline underline-offset-2">{match[1]}</Link>
        ) : (
          <Fragment key={i}>{part}</Fragment>
        );
      })}
    </p>
  );
}

export default async function PostPage({ params }: P) {
  const { slug } = await params;
  const { locale, m } = await resolveLocale(params);
  const p = list.find((x) => x.slug === slug);
  if (!p) notFound();
  const t = p.t[locale];
  const g = p.guide?.[locale];
  const beach = p.beachPointId ? getRanking().all.find((r) => r.point.point_id === p.beachPointId) : undefined;
  const url = SITE_URL + "/" + locale + "/blog/" + slug;
  const related = (p.related ?? []).flatMap((s) => list.filter((x) => x.slug === s));

  return (
    <article className="mx-auto max-w-[70ch] space-y-5 text-[17px] leading-relaxed">
      <JsonLd
        data={[
          {
            "@context": "https://schema.org",
            "@type": "Article",
            headline: t.title,
            description: t.summary,
            datePublished: p.date,
            dateModified: p.updated ?? p.date,
            image: [SITE_URL + p.image.src],
            author: { "@type": "Person", name: "Tomás (QualPraia)" },
            publisher: { "@type": "Organization", name: "QualPraia", url: SITE_URL, logo: { "@type": "ImageObject", url: SITE_URL + "/brand/logo-icon.svg" } },
            mainEntityOfPage: { "@type": "WebPage", "@id": url },
            inLanguage: htmlLang[locale],
            ...(p.sources ? { citation: p.sources.map((s) => s.url) } : {}),
          },
          {
            "@context": "https://schema.org",
            "@type": "BreadcrumbList",
            itemListElement: [
              { "@type": "ListItem", position: 1, name: m.tourist.home, item: SITE_URL + "/" + locale },
              { "@type": "ListItem", position: 2, name: m.blogTitle, item: SITE_URL + "/" + locale + "/blog" },
              { "@type": "ListItem", position: 3, name: t.title, item: url },
            ],
          },
          ...(g && g.faq.length
            ? [{
                "@context": "https://schema.org",
                "@type": "FAQPage",
                mainEntity: g.faq.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: plain(a) } })),
              }]
            : []),
        ]}
      />
      <nav aria-label={m.ux.breadcrumb} className="flex flex-wrap items-center gap-x-2 text-sm text-muted-foreground">
        <Link className="inline-flex min-h-11 min-w-11 items-center underline" href="/" locale={locale}>{m.tourist.home}</Link>
        <span aria-hidden="true">/</span>
        <Link className="inline-flex min-h-11 min-w-11 items-center underline" href="/blog" locale={locale}>{m.blogTitle}</Link>
      </nav>
      <header className="space-y-2">
        <p className="text-sm font-semibold text-primary">
          {m.blogTitle}
          {p.sample ? " · " + m.sample : ""}
        </p>
        <h1 className="text-3xl font-extrabold leading-tight tracking-tight sm:text-4xl">{t.title}</h1>
        <p className="text-sm text-muted-foreground">
          <time dateTime={p.date}>{formatEditorialDate(p.date, locale)}</time>
          {p.updated && p.updated !== p.date && (
            <> · {m.tourist.updated} <time dateTime={p.updated}>{formatEditorialDate(p.updated, locale)}</time></>
          )}
          {" · Tomás (QualPraia)"}
        </p>
      </header>

      <EditorialFigure image={p.image} locale={locale} photoCreditLabel={m.photoCredit} publicDomainLabel={m.ux.publicDomain} priority />

      <p className="rounded-2xl bg-secondary p-4 font-medium text-secondary-foreground">{t.summary}</p>

      {g
        ? g.sections.map((section, idx) => (
            <Fragment key={section.heading}>
              <section className="space-y-3">
                <h2 className="pt-2 text-2xl font-extrabold leading-tight tracking-tight">{section.heading}</h2>
                {section.paragraphs.map((b) => <RichText key={b} text={b} locale={locale} />)}
              </section>
              {idx === 0 && <AdSlot label={m.ad} placeholder={m.adPlaceholder} cta={m.adCta} message={m.adMessage} />}
            </Fragment>
          ))
        : t.body.map((b, idx) => {
            const inline = p.inlineImages?.find((img) => img.afterIndex === idx);
            return (
              <Fragment key={b}>
                <p>{b}</p>
                {idx === 0 && <AdSlot label={m.ad} placeholder={m.adPlaceholder} cta={m.adCta} message={m.adMessage} />}
                {inline && <EditorialFigure image={inline} locale={locale} photoCreditLabel={m.photoCredit} publicDomainLabel={m.ux.publicDomain} />}
              </Fragment>
            );
          })}

      {g && g.faq.length > 0 && (
        <section className="space-y-3">
          <h2 className="pt-2 text-2xl font-extrabold tracking-tight">{m.tourist.faq}</h2>
          {g.faq.map(([q, a]) => (
            <div key={q} className="rounded-xl border bg-card p-4">
              <h3 className="font-bold">{q}</h3>
              <p className="mt-1">{a}</p>
            </div>
          ))}
        </section>
      )}

      <p>
        <Link href="/praias?status=PROPRIA" locale={locale} className="inline-flex min-h-11 items-center rounded-xl bg-primary px-4 py-2 font-semibold text-primary-foreground">
          {m.tourist.checkBeaches}
        </Link>
      </p>

      {beach && (
        <p className="flex flex-wrap items-center gap-2 rounded-2xl bg-card p-4 card-elevated">
          <Link className="font-semibold underline" href={"/pontos/" + beach.point.point_id} locale={locale}>
            {beach.point.beach_name} · {m.point} {beach.point.point_id}
          </Link>
          <StatusBadge condition={beach.sanitary.condition} label={m.status[beach.sanitary.condition]} />
        </p>
      )}

      {p.sources && (
        <section className="space-y-2 border-t pt-4 text-sm">
          <h2 className="text-lg font-extrabold">{m.tourist.sources}</h2>
          <ul className="list-disc space-y-1 pl-5">
            {p.sources.map((s) => (
              <li key={s.url} className="break-words">
                <a href={s.url} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center py-2 underline underline-offset-2">{s.names?.[locale] ?? s.name}</a>
              </li>
            ))}
          </ul>
        </section>
      )}

      {related.length > 0 && (
        <section className="space-y-2 border-t pt-4">
          <h2 className="text-xl font-extrabold">{m.tourist.related}</h2>
          <ul className="space-y-2">
            {related.map((r) => (
              <li key={r.slug}>
                <Link href={"/blog/" + r.slug} locale={locale} className="flex min-h-11 items-center rounded-xl bg-card p-3 font-semibold text-primary underline-offset-2 hover:underline card-elevated">
                  {r.t[locale].title}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
    </article>
  );
}
