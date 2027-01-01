import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { setRequestLocale } from "next-intl/server";
import { SITE_URL } from "@/server/data";
import { isLocale, locales, messages, ogLocale, type Locale } from "@/messages";

export type LocaleParams = { params: Promise<{ locale: string }> };

export async function resolveLocale(params: Promise<{ locale: string }>) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  setRequestLocale(locale);
  return { locale, m: messages[locale] };
}

/** Metadados por idioma com canonical, hreflang (pt-BR, es, en, ru) e x-default → pt. */
export function pageMetadata(locale: Locale, path: string, title: string, description: string, article?: { image: string; width: number; height: number; alt: string; published: string; modified: string }): Metadata {
  const languages: Record<string, string> = { "x-default": SITE_URL + "/pt" + path };
  for (const l of locales) languages[l === "pt" ? "pt-BR" : l] = SITE_URL + "/" + l + path;
  const image = article
    ? { url: SITE_URL + article.image, width: article.width, height: article.height, alt: article.alt }
    : path.startsWith("/pontos/")
      ? { url: SITE_URL + "/api/og/" + locale + path.slice("/pontos".length), width: 1200, height: 630, alt: title }
      : { url: SITE_URL + "/api/instagram/" + locale, width: 1080, height: 1350, alt: messages[locale].tagline };
  return {
    metadataBase: new URL(SITE_URL),
    title, description,
    alternates: { canonical: SITE_URL + "/" + locale + path, languages },
    openGraph: {
      title, description, siteName: "QualPraia", locale: ogLocale[locale],
      alternateLocale: locales.filter((l) => l !== locale).map((l) => ogLocale[l]),
      url: SITE_URL + "/" + locale + path,
      images: [image],
      ...(article
        ? { type: "article" as const, publishedTime: article.published, modifiedTime: article.modified }
        : { type: "website" as const }),
    },
    twitter: { card: "summary_large_image", title, description, images: [image] },
  };
}

export const generateLocaleParams = () => locales.map((locale) => ({ locale }));
