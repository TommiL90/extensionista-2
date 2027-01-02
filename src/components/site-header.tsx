"use client";
import { Search } from "lucide-react";
import { Link, usePathname } from "@/i18n/navigation";
import type { Locale, Messages } from "@/messages";
import { cn } from "@/lib/utils";
import { LocaleSwitcher } from "./locale-switcher";

export function SiteHeader({ locale, m }: { locale: Locale; m: Messages }) {
  const pathname = usePathname();
  const isHome = pathname === "/";
  const isBeaches = pathname.startsWith("/praias") || pathname.startsWith("/pontos");
  const isMore = !isHome && !isBeaches;

  const nav = [
    { href: "/", label: m.nav.todayShort, active: isHome },
    { href: "/praias", label: m.nav.beachesShort, active: isBeaches },
    { href: "/mais", label: m.nav.more, active: isMore },
  ] as const;

  return (
    <header className="sticky top-0 z-30 border-b bg-background/95 pt-[env(safe-area-inset-top,0px)] backdrop-blur-md">
      <a
        href="#conteudo"
        className="sr-only focus:not-sr-only focus:absolute focus:left-2 focus:top-2 focus:z-50 focus:rounded focus:bg-primary focus:px-3 focus:py-2 focus:text-primary-foreground"
      >
        {m.ux.skip}
      </a>
      <div className="mx-auto flex h-12 max-w-6xl items-center justify-between gap-2 px-4 sm:h-14 lg:h-16">
        <Link href="/" locale={locale} className="flex min-h-11 min-w-0 items-center" aria-label="QualPraia">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/brand/logo-b-lockup.svg" alt="QualPraia" width={132} height={35} className="h-7 w-auto max-w-full object-contain sm:h-8 dark:hidden" />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/brand/logo-b-lockup-dark.svg" alt="" width={132} height={35} className="hidden h-7 w-auto max-w-full object-contain sm:h-8 dark:block" />
        </Link>

        <nav aria-label={m.ux.mobileNav} className="hidden items-center gap-1 lg:flex">
          {nav.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              locale={locale}
              aria-current={item.active ? "page" : undefined}
              className={cn(
                "inline-flex min-h-11 items-center rounded-full px-4 text-sm font-semibold transition-colors",
                item.active ? "bg-primary text-primary-foreground" : "text-foreground hover:bg-accent",
              )}
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="flex shrink-0 items-center gap-1.5">
          <Link
            href="/praias?focus=search"
            locale={locale}
            aria-label={m.searchButton}
            className="inline-flex size-11 items-center justify-center rounded-full border border-border bg-card text-foreground hover:bg-accent tap-press"
          >
            <Search className="size-4" aria-hidden="true" />
          </Link>
          <LocaleSwitcher locale={locale} label={m.language} />
        </div>
      </div>
    </header>
  );
}
