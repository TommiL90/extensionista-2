import { EditorialCard } from "@/components/editorial-media";
import { posts } from "@/content/posts";
import { pageMetadata, resolveLocale, type LocaleParams } from "@/lib/page";

export async function generateMetadata({ params }: LocaleParams) {
  const { locale, m } = await resolveLocale(params);
  return pageMetadata(locale, "/blog", m.blogTitle + " — QualPraia", m.metaDescription);
}

export default async function Index({ params }: LocaleParams) {
  const { locale, m } = await resolveLocale(params);
  return (
    <div className="space-y-5">
      <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">{m.blogTitle}</h1>
      <div className="grid gap-4 md:grid-cols-2">
        {posts
          .filter((p) => p.kind === "blog")
          .map((p) => (
            <EditorialCard key={p.slug} post={p} locale={locale} m={m} headingAs="h2" />
          ))}
      </div>
    </div>
  );
}
