import { defineRouting } from "next-intl/routing";
import { locales } from "@/messages";
export const routing = defineRouting({ locales: [...locales], defaultLocale: "pt", localePrefix: "always", localeDetection: true, localeCookie: { name: "NEXT_LOCALE", maxAge: 60 * 60 * 24 * 365, sameSite: "lax" } });
