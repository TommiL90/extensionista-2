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
import { locales } from "@/messages";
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
  return p ? pageMetadata(locale, "/blog/" + slug, p.t[locale].title + " — QualPraia", p.t[locale].summary) : {};
}

export default async function PostPage({ params }: P) {
  const { slug } = await params;
  const { locale, m } = await resolveLocale(params);
  const p = list.find((x) => x.slug === slug);
  if (!p) notFound();
  const t = p.t[locale];
  const beach = p.beachPointId ? getRanking().all.find((r) => r.point.point_id === p.beachPointId) : undefined;

  return (
    <article className="mx-auto max-w-[70ch] space-y-5 text-[17px] leading-relaxed">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "BlogPosting",
          headline: t.title,
          datePublished: p.date,
          dateModified: p.date,
          image: SITE_URL + p.image.src,
          author: { "@type": "Person", name: "Tomás (QualPraia)" },
          inLanguage: locale,
        }}
      />
      <header className="space-y-2">
        <p className="text-sm font-semibold text-primary">
          {m.blogTitle}
          {p.sample ? " · " + m.sample : ""}
        </p>
        <h1 className="text-3xl font-extrabold leading-tight tracking-tight sm:text-4xl">{t.title}</h1>
        <p className="text-sm text-muted-foreground">
          <time dateTime={p.date}>{formatEditorialDate(p.date, locale)}</time>
        </p>
      </header>

      <EditorialFigure image={p.image} locale={locale} photoCreditLabel={m.photoCredit} publicDomainLabel={m.ux.publicDomain} priority />

      <p className="rounded-2xl bg-secondary p-4 font-medium text-secondary-foreground">{t.summary}</p>

      {t.body.map((b, idx) => {
        const inline = p.inlineImages?.find((img) => img.afterIndex === idx);
        return (
          <Fragment key={b}>
            <p>{b}</p>
            {idx === 0 && <AdSlot label={m.ad} placeholder={m.adPlaceholder} cta={m.adCta} message={m.adMessage} />}
            {inline && <EditorialFigure image={inline} locale={locale} photoCreditLabel={m.photoCredit} publicDomainLabel={m.ux.publicDomain} />}
          </Fragment>
        );
      })}

      {beach && (
        <p className="flex flex-wrap items-center gap-2 rounded-2xl bg-card p-4 card-elevated">
          <Link className="font-semibold underline" href={"/pontos/" + beach.point.point_id} locale={locale}>
            {beach.point.beach_name} · {m.point} {beach.point.point_id}
          </Link>
          <StatusBadge condition={beach.sanitary.condition} label={m.status[beach.sanitary.condition]} />
        </p>
      )}
    </article>
  );
}
