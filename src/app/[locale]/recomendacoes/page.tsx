import { posts } from "@/content/posts";
import { Link } from "@/i18n/navigation";
import { pageMetadata, resolveLocale, type LocaleParams } from "@/lib/page";

export async function generateMetadata({ params }: LocaleParams) {
  const { locale, m } = await resolveLocale(params);
  return pageMetadata(locale, "/recomendacoes", m.recoTitle + " — QualPraia", m.metaDescription);
}

export default async function Index({ params }: LocaleParams) {
  const { locale, m } = await resolveLocale(params);
  return (
    <div className="space-y-4">
      <h1 className="text-3xl font-extrabold">{m.recoTitle}</h1>
      <ul className="grid gap-3 md:grid-cols-2">
        {posts.filter((p) => p.kind === "reco").map((p) => (
          <li key={p.slug} className="rounded-2xl border bg-card p-4">
            {p.sample && <p className="text-xs font-bold uppercase text-muted-foreground">{m.sample}</p>}
            <h2 className="text-lg font-bold"><Link href={"/recomendacoes/" + p.slug} locale={locale}>{p.t[locale].title}</Link></h2>
            <p className="text-sm">{p.t[locale].summary}</p>
          </li>
        ))}
      </ul>
    </div>
  );
}
