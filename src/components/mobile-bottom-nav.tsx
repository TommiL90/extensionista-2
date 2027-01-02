"use client";
import { Compass, MapPin, Menu } from "lucide-react";
import { Link, usePathname } from "@/i18n/navigation";
import type { Locale } from "@/messages";
import { cn } from "@/lib/utils";

export function MobileBottomNav({
  locale,
  labels,
}: {
  locale: Locale;
  labels: { today: string; beaches: string; more: string; navigation: string };
}) {
  const pathname = usePathname();
  // Point Detail owns the bottom thumb zone with its sticky Directions/Rescue bar
  if (pathname.startsWith("/pontos/")) return null;

  const isHome = pathname === "/";
  const isBeaches = pathname.startsWith("/praias");
  const isMore = !isHome && !isBeaches;

  const items = [
    { href: "/", label: labels.today, active: isHome, Icon: Compass },
    { href: "/praias", label: labels.beaches, active: isBeaches, Icon: MapPin },
    { href: "/mais", label: labels.more, active: isMore, Icon: Menu },
  ] as const;

  return (
    <nav
      aria-label={labels.navigation}
      data-mobile-nav
      className="fixed inset-x-0 bottom-0 z-40 border-t bg-card/95 backdrop-blur-md pb-[env(safe-area-inset-bottom,0px)] lg:hidden"
    >
      <ul className="mx-auto grid h-16 max-w-md grid-cols-3">
        {items.map(({ href, label, active, Icon }) => (
          <li key={href} className="flex">
            <Link
              href={href}
              locale={locale}
              aria-current={active ? "page" : undefined}
              className={cn(
                "relative flex flex-1 flex-col items-center justify-center gap-0.5 text-xs transition-colors tap-press",
                active ? "font-bold text-primary" : "font-medium text-muted-foreground hover:text-foreground",
              )}
            >
              {active && <span className="absolute top-0 h-0.5 w-10 rounded-full bg-primary" aria-hidden="true" />}
              <Icon className={cn("size-5", active && "stroke-[2.4]")} aria-hidden="true" />
              <span className="max-w-full px-1 text-center leading-tight">{label}</span>
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
