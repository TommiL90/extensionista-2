import { Link } from "@/i18n/navigation";
import type { Locale, Messages } from "@/messages";
import { LocaleSwitcher } from "./locale-switcher";

export function SiteHeader({ locale, m }: { locale: Locale; m: Messages }) {
  const nav = [["/", m.nav.home], ["/praias", m.nav.list], ["/metodologia", m.nav.method], ["/blog", m.nav.blog], ["/feedback", m.nav.feedback]] as const;
  return (
    <header className="border-b bg-card/80">
      <a href="#conteudo" className="sr-only focus:not-sr-only focus:absolute focus:left-2 focus:top-2 focus:z-50 focus:rounded focus:bg-primary focus:px-3 focus:py-2 focus:text-primary-foreground">Skip</a>
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2 px-4 py-2">
        <Link href="/" locale={locale} className="flex min-h-12 items-center" aria-label="QualPraia">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/brand/logo-b-lockup.svg" alt="QualPraia" width={150} height={40} className="h-10 w-auto dark:hidden" />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/brand/logo-b-lockup-dark.svg" alt="" width={150} height={40} className="hidden h-10 w-auto dark:block" />
        </Link>
        <LocaleSwitcher locale={locale} label={m.language} />
      </div>
      <nav aria-label="Menu" className="mx-auto max-w-6xl overflow-x-auto px-2 pb-1">
        <ul className="flex gap-1 text-sm font-medium">
          {nav.map(([href, label]) => (<li key={href}><Link href={href} locale={locale} className="inline-flex min-h-11 items-center whitespace-nowrap rounded-lg px-3 hover:bg-accent focus-visible:outline-2 focus-visible:outline-ring">{label}</Link></li>))}
        </ul>
      </nav>
    </header>
  );
}
