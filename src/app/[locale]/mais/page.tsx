import { feedbackUrl } from "@/lib/safe-url";
import { BookOpen, Camera, ChevronRight, Compass, Download, Info, MessageSquare } from "lucide-react";
import { LocaleSwitcher } from "@/components/locale-switcher";
import { Link } from "@/i18n/navigation";
import { pageMetadata, resolveLocale, type LocaleParams } from "@/lib/page";

export async function generateMetadata({ params }: LocaleParams) {
  const { locale, m } = await resolveLocale(params);
  return pageMetadata(locale, "/mais", m.moreTitle + " — QualPraia", m.metaDescription);
}

export default async function MaisPage({ params }: LocaleParams) {
  const { locale, m } = await resolveLocale(params);

  const trustItems = [
    { href: "/metodologia", label: m.nav.method, Icon: Info },
    { href: "/instagram", label: m.nav.instagram, Icon: Camera },
    ...(feedbackUrl ? [{ href: "/feedback", label: m.nav.feedback, Icon: MessageSquare }] : []),
  ] as const;

  const editorialItems = [
    { href: "/blog", label: m.nav.blog, Icon: BookOpen },
    { href: "/recomendacoes", label: m.nav.reco, Icon: Compass },
  ] as const;

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">{m.moreTitle}</h1>

      <section className="space-y-2">
        <h2 className="text-sm font-bold text-muted-foreground">{m.morePrefs}</h2>
        <div className="divide-y divide-border/60 overflow-hidden rounded-2xl bg-card card-elevated">
          <div className="flex min-h-14 items-center justify-between gap-3 px-4 py-2">
            <span className="text-sm font-semibold">{m.language}</span>
            <LocaleSwitcher locale={locale} label={m.language} compact={false} />
          </div>
          <Link
            href="/instalar"
            locale={locale}
            className="flex min-h-14 items-center justify-between gap-3 px-4 py-3 text-sm font-semibold hover:bg-accent/50"
          >
            <span className="inline-flex items-center gap-3">
              <Download className="size-4 text-primary" aria-hidden="true" />
              {m.nav.install}
            </span>
            <ChevronRight className="size-4 text-muted-foreground" aria-hidden="true" />
          </Link>
        </div>
      </section>

      <section className="space-y-2">
        <h2 className="text-sm font-bold text-muted-foreground">{m.moreTrust}</h2>
        <ul className="divide-y divide-border/60 overflow-hidden rounded-2xl bg-card card-elevated">
          {trustItems.map(({ href, label, Icon }) => (
            <li key={href}>
              <Link
                href={href}
                locale={locale}
                className="flex min-h-14 items-center justify-between gap-3 px-4 py-3 text-sm font-semibold hover:bg-accent/50"
              >
                <span className="inline-flex items-center gap-3">
                  <Icon className="size-4 text-primary" aria-hidden="true" />
                  {label}
                </span>
                <ChevronRight className="size-4 text-muted-foreground" aria-hidden="true" />
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section className="space-y-2">
        <div className="space-y-0.5">
          <h2 className="text-sm font-bold text-muted-foreground">{m.moreEditorial}</h2>
          <p className="text-xs text-muted-foreground">{m.editorialIndependent}</p>
        </div>
        <ul className="divide-y divide-border/60 overflow-hidden rounded-2xl bg-card card-elevated">
          {editorialItems.map(({ href, label, Icon }) => (
            <li key={href}>
              <Link
                href={href}
                locale={locale}
                className="flex min-h-14 items-center justify-between gap-3 px-4 py-3 text-sm font-semibold hover:bg-accent/50"
              >
                <span className="inline-flex items-center gap-3">
                  <Icon className="size-4 text-primary" aria-hidden="true" />
                  {label}
                </span>
                <ChevronRight className="size-4 text-muted-foreground" aria-hidden="true" />
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
