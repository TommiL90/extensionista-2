import { EditorialCard } from "@/components/editorial-media";
import { posts } from "@/content/posts";
import { pageMetadata, resolveLocale, type LocaleParams } from "@/lib/page";

export async function generateMetadata({ params }: LocaleParams) {
  const { locale, m } = await resolveLocale(params);
  return pageMetadata(locale, "/recomendacoes", m.recoTitle + " — QualPraia", m.metaDescription);
}

export default async function Index({ params }: LocaleParams) {
  const { locale, m } = await resolveLocale(params);
  return (
    <div className="space-y-5">
      <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">{m.recoTitle}</h1>
      <div className="grid gap-4 md:grid-cols-2">
        {posts
          .filter((p) => p.kind === "reco")
          .map((p) => (
            <EditorialCard key={p.slug} post={p} locale={locale} m={m} />
          ))}
      </div>
    </div>
  );
}
