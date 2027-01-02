import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";
import type { Metadata, Viewport } from "next";
import { siteVerification } from "@/lib/safe-url";
import { preload } from "react-dom";
import { NextIntlClientProvider } from "next-intl";
import { MobileBottomNav } from "@/components/mobile-bottom-nav";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { SvgSprite } from "@/components/svg-sprite";
import { SwRegister } from "@/components/sw-register";
import { generateLocaleParams, resolveLocale, type LocaleParams } from "@/lib/page";
import { htmlLang } from "@/messages";
import "../globals.css";


export const generateStaticParams = generateLocaleParams;
export const dynamicParams = false;
export const viewport: Viewport = {
  viewportFit: "cover",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#FBF8F2" },
    { media: "(prefers-color-scheme: dark)", color: "#07161F" },
  ],
};

const verification = siteVerification(process.env.GOOGLE_SITE_VERIFICATION, process.env.BING_SITE_VERIFICATION);
export const metadata: Metadata = verification ? { verification } : {};

export default async function LocaleLayout({ children, params }: LocaleParams & { children: React.ReactNode }) {
  const { locale, m } = await resolveLocale(params);
  // Só o subconjunto latino é pré-carregado; cirílico (ru) e latin-ext são descobertos pelo CSS via unicode-range.
  preload("/fonts/web/onest-latin.woff2", { as: "font", type: "font/woff2", crossOrigin: "anonymous" });
  preload("/fonts/web/unbounded-latin.woff2", { as: "font", type: "font/woff2", crossOrigin: "anonymous" });
  return (
    <html lang={htmlLang[locale]}>
      <body className="min-h-dvh">
        <SvgSprite />
        <NextIntlClientProvider locale={locale} messages={{}}>
          <SiteHeader locale={locale} m={m} />
          <main id="conteudo" className="mx-auto max-w-6xl px-4 pb-6 pt-2 sm:py-6">{children}</main>
          <SiteFooter locale={locale} m={m} />
          <MobileBottomNav
            locale={locale}
            labels={{ today: m.nav.todayShort, beaches: m.nav.beachesShort, more: m.nav.more, navigation: m.ux.mobileNav }}
          />
          <SwRegister />
          <Analytics />
          <SpeedInsights />
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
