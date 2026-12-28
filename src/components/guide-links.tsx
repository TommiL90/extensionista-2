import { BookOpen } from "lucide-react";
import { posts } from "@/content/posts";
import { Link } from "@/i18n/navigation";
import type { Locale } from "@/messages";

export function GuideLinks({ slugs, locale, title }: { slugs: string[]; locale: Locale; title: string }) {
  const items = slugs.flatMap((s) => posts.filter((p) => p.kind === "blog" && p.slug === s));
  if (!items.length) return null;
  return (
    <section className="space-y-2 rounded-2xl bg-card p-4 card-elevated">
      <h2 className="text-lg font-extrabold">{title}</h2>
      <ul className="divide-y divide-border/60">
        {items.map((p) => (
          <li key={p.slug}>
            <Link href={"/blog/" + p.slug} locale={locale} className="flex min-h-11 items-center gap-2 py-2 text-sm font-semibold text-primary underline-offset-2 hover:underline">
              <BookOpen className="size-4 shrink-0" aria-hidden="true" />
              {p.t[locale].title}
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
