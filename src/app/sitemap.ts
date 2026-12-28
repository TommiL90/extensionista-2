import type { MetadataRoute } from "next";
import { posts } from "@/content/posts";
import { SITE_URL, ima, points, weather } from "@/server/data";
import { locales } from "@/messages";

export default function sitemap(): MetadataRoute.Sitemap {
  const paths = ["", "/praias", "/mais", "/metodologia", "/blog", "/recomendacoes", "/feedback", "/instalar", ...points.map((p) => "/pontos/" + p.point_id), ...posts.map((p) => (p.kind === "blog" ? "/blog/" : "/recomendacoes/") + p.slug)];
  return paths.map((path) => {
    const post = posts.find((p) => path === (p.kind === "blog" ? "/blog/" : "/recomendacoes/") + p.slug);
    return {
    url: SITE_URL + "/pt" + path,
    lastModified: post ? (post.updated ?? post.date) : path === "" || path.startsWith("/pontos") ? weather.fetched_at : ima.fetched_at,
    alternates: { languages: Object.fromEntries([...locales.map((l) => [l === "pt" ? "pt-BR" : l, SITE_URL + "/" + l + path]), ["x-default", SITE_URL + "/pt" + path]]) },
    };
  });
}
