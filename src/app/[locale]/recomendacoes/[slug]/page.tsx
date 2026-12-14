import { notFound } from "next/navigation";
import { AdSlot } from "@/components/ad-slot";
import { JsonLd } from "@/components/json-ld";
import { StatusBadge } from "@/components/status-badge";
import { posts } from "@/content/posts";
import { Link } from "@/i18n/navigation";
import { getRanking } from "@/server/data";
import { pageMetadata, resolveLocale } from "@/lib/page";
import { locales } from "@/messages";

type P = { params: Promise<{ locale: string; slug: string }> };
const list = posts.filter((p) => p.kind === "reco");
export const dynamicParams = false;
export function generateStaticParams() { return locales.flatMap((locale) => list.map((p) => ({ locale, slug: p.slug }))); }

export async function generateMetadata({ params }: P) {
  const { slug } = await params;
  const { locale } = await resolveLocale(params);
  const p = list.find((x) => x.slug === slug);
  return p ? pageMetadata(locale, "/recomendacoes/" + slug, p.t[locale].title + " — QualPraia", p.t[locale].summary) : {};
}

export default async function PostPage({ params }: P) {
  const { slug } = await params;
  const { locale, m } = await resolveLocale(params);
  const p = list.find((x) => x.slug === slug);
  if (!p) notFound();
  const t = p.t[locale];
  const beach = p.beachPointId ? getRanking().all.find((r) => r.point.point_id === p.beachPointId) : undefined;
  return (
    <article className="mx-auto max-w-[70ch] space-y-5 text-[17px]">
      <JsonLd data={{ "@context": "https://schema.org", "@type": "BlogPosting", headline: t.title, datePublished: p.date, dateModified: p.date, author: { "@type": "Person", name: "Tomás (QualPraia)" }, inLanguage: locale }} />
      <p className="text-sm font-bold uppercase text-muted-foreground">{p.kind === "blog" ? m.blogTitle : m.nav.reco}{p.sample ? " · " + m.sample : ""}</p>
      <h1 className="text-4xl font-extrabold leading-tight">{t.title}</h1>
      <p className="text-sm text-muted-foreground"><time dateTime={p.date}>{p.date}</time></p>
      <p className="rounded-xl bg-secondary p-4 font-medium text-secondary-foreground">{t.summary}</p>
      <AdSlot label={m.ad} placeholder={m.adPlaceholder} cta={m.adCta} message={m.adMessage} />
      {t.body.map((b) => <p key={b}>{b}</p>)}
      {beach && (<p className="flex flex-wrap items-center gap-2"><Link className="font-semibold underline" href={"/pontos/" + beach.point.point_id} locale={locale}>{beach.point.beach_name} · {m.point} {beach.point.point_id}</Link><StatusBadge condition={beach.sanitary.condition} label={m.status[beach.sanitary.condition]} /></p>)}
    </article>
  );
}
