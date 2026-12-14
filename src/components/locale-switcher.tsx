"use client";
import { Languages } from "lucide-react";
import { usePathname, useRouter } from "@/i18n/navigation";
import { localeNames, locales, type Locale } from "@/messages";

export function LocaleSwitcher({ locale, label }: { locale: Locale; label: string }) {
  const router = useRouter();
  const pathname = usePathname();
  return (
    <label className="flex items-center gap-2 text-sm">
      <Languages className="size-5" aria-hidden="true" />
      <span className="sr-only">{label}</span>
      <select
        className="min-h-11 rounded-lg border border-input bg-card px-2"
        value={locale}
        onChange={(e) => {
          const next = e.target.value as Locale;
          document.cookie = "NEXT_LOCALE=" + next + "; path=/; max-age=31536000; samesite=lax";
          router.replace(pathname, { locale: next });
        }}
      >
        {locales.map((l) => (<option key={l} value={l} lang={l}>{localeNames[l]}</option>))}
      </select>
    </label>
  );
}
