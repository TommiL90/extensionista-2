"use client";
import { ChevronDown, Globe } from "lucide-react";
import { usePathname, useRouter } from "@/i18n/navigation";
import { preserveLocation } from "@/lib/navigation-url";
import { localeNames, locales, type Locale } from "@/messages";

export function LocaleSwitcher({ locale, label, compact = true }: { locale: Locale; label: string; compact?: boolean }) {
  const router = useRouter();
  const pathname = usePathname();

  const onChange = (next: Locale) => {
    document.cookie = "NEXT_LOCALE=" + next + "; path=/; max-age=31536000; samesite=lax";
    router.replace(preserveLocation(pathname, window.location.search, window.location.hash), { locale: next, scroll: false });
  };

  if (compact) {
    return (
      <label className="relative inline-flex min-h-11 min-w-11 items-center gap-1 rounded-full border border-border bg-card px-2.5 text-xs font-bold text-foreground tap-press">
        <Globe className="size-3.5 shrink-0 text-primary" aria-hidden="true" />
        <span className="uppercase">{locale}</span>
        <ChevronDown className="size-3.5 shrink-0 text-muted-foreground" aria-hidden="true" />
        <select
          aria-label={label}
          className="peer absolute -inset-px h-[calc(100%+2px)] w-[calc(100%+2px)] cursor-pointer text-base opacity-0"
          value={locale}
          onChange={(e) => onChange(e.target.value as Locale)}
        >
          {locales.map((l) => (
            <option key={l} value={l} lang={l}>
              {localeNames[l]}
            </option>
          ))}
        </select>
      </label>
    );
  }

  return (
    <label className="relative inline-flex min-h-11 items-center gap-1.5 rounded-full border border-border bg-card px-3 text-sm font-semibold text-foreground tap-press">
      <Globe className="size-4 shrink-0 text-primary" aria-hidden="true" />
      <span className="sr-only">{label}</span>
      <select
        aria-label={label}
        className="min-h-11 cursor-pointer appearance-none rounded-md bg-transparent pr-1 text-base font-semibold"
        value={locale}
        onChange={(e) => onChange(e.target.value as Locale)}
      >
        {locales.map((l) => (
          <option key={l} value={l} lang={l}>
            {localeNames[l]}
          </option>
        ))}
      </select>
    </label>
  );
}
