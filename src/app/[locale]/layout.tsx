import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";
import type { Viewport } from "next";
import { NextIntlClientProvider } from "next-intl";
import { Onest, Unbounded } from "next/font/google";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { SwRegister } from "@/components/sw-register";
import { generateLocaleParams, resolveLocale, type LocaleParams } from "@/lib/page";
import { htmlLang } from "@/messages";
import "../globals.css";

const onest = Onest({ subsets: ["latin", "latin-ext", "cyrillic", "cyrillic-ext"], variable: "--font-onest", display: "swap" });
const unbounded = Unbounded({ subsets: ["latin", "cyrillic"], weight: ["600"], variable: "--font-unbounded", display: "swap" });

export const generateStaticParams = generateLocaleParams;
export const dynamicParams = false;
export const viewport: Viewport = { themeColor: [{ media: "(prefers-color-scheme: light)", color: "#0A5C7D" }, { media: "(prefers-color-scheme: dark)", color: "#07161F" }] };

export default async function LocaleLayout({ children, params }: LocaleParams & { children: React.ReactNode }) {
  const { locale, m } = await resolveLocale(params);
  return (
    <html lang={htmlLang[locale]} className={onest.variable + " " + unbounded.variable}>
      <body className="min-h-dvh">
        <NextIntlClientProvider locale={locale} messages={{}}>
        <SiteHeader locale={locale} m={m} />
        <main id="conteudo" className="mx-auto max-w-6xl px-4 py-6">{children}</main>
        <SiteFooter locale={locale} m={m} />
        <SwRegister />
        <Analytics />
        <SpeedInsights />
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
