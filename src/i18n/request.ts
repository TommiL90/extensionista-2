import { getRequestConfig } from "next-intl/server";
import { hasLocale } from "next-intl";
import { routing } from "./routing";
import { messages } from "@/messages";
export default getRequestConfig(async ({ requestLocale }) => {
  const req = await requestLocale;
  const locale = hasLocale(routing.locales, req) ? req : routing.defaultLocale;
  return { locale, messages: { app: { tagline: messages[locale].tagline } } };
});
