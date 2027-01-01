import type { MetadataRoute } from "next";
import { posts } from "@/content/posts";
import { feedbackUrl } from "@/lib/safe-url";
import { SITE_URL, ima, points, weather } from "@/server/data";
import { htmlLang, locales } from "@/messages";

export default function sitemap(): MetadataRoute.Sitemap {
  const paths: { path: string; lastModified?: string }[] = [
    { path: "", lastModified: weather.fetched_at },
    { path: "/praias", lastModified: ima.fetched_at },
    ...["/mais", "/metodologia", "/blog", "/recomendacoes", "/instalar"].map((path) => ({ path })),
    ...(feedbackUrl ? [{ path: "/feedback" }] : []),
    ...points.map((p) => ({ path: "/pontos/" + p.point_id, lastModified: weather.fetched_at })),
    ...posts.map((p) => ({
      path: (p.kind === "blog" ? "/blog/" : "/recomendacoes/") + p.slug,
      lastModified: p.updated ?? p.date,
    })),
  ];
  return paths.flatMap(({ path, lastModified }) => {
    const languages = Object.fromEntries(locales.map((l) => [htmlLang[l], SITE_URL + "/" + l + path]));
    languages["x-default"] = languages[htmlLang.pt];
    return locales.map((l) => ({ url: languages[htmlLang[l]], lastModified, alternates: { languages } }));
  });
}
