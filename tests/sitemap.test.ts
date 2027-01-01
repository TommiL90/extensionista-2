import { describe, expect, it } from "vitest";
import sitemap from "@/app/sitemap";
import { feedbackUrl } from "@/lib/safe-url";
import { htmlLang, locales } from "@/messages";
import { SITE_URL, ima, weather } from "@/server/data";

describe("sitemap multilíngue", () => {
  const entries = sitemap();
  const urls = new Map(entries.map((e) => [e.url, e]));
  it("inclui cada variante uma vez, com os mesmos alternates em todos os idiomas", () => {
    expect(urls.size).toBe(entries.length);
    const paths = new Set(entries.map((e) => new URL(e.url).pathname.slice(3)));
    for (const path of paths) {
      const expected: Record<string, string> = { "x-default": SITE_URL + "/pt" + path };
      for (const l of locales) expected[htmlLang[l]] = SITE_URL + "/" + l + path;
      for (const url of Object.values(expected)) {
        expect(urls.get(url)?.alternates?.languages).toEqual(expected);
      }
    }
  });

  it("usa datas das fontes certas e só indexa feedback quando configurado", () => {
    for (const l of locales) {
      const base = SITE_URL + "/" + l;
      expect(urls.get(base)?.lastModified).toBe(weather.fetched_at);
      expect(urls.get(base + "/praias")?.lastModified).toBe(ima.fetched_at);
      expect(urls.get(base + "/instalar")?.lastModified).toBeUndefined();
      expect(urls.has(base + "/feedback")).toBe(Boolean(feedbackUrl));
    }
  });
});
