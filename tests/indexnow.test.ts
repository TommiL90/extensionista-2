import { describe, expect, it, vi } from "vitest";
import { readFileSync } from "node:fs";
import { INDEXNOW_KEY, INDEXNOW_ENDPOINT, changedPages, parseSitemap, submitUrls, type Snapshot } from "../scripts/indexnow";
import { siteVerification } from "@/lib/safe-url";

const site = "https://qualpraia.vercel.app";

describe("IndexNow", () => {
  it("publica a chave na raiz", () => {
    expect(readFileSync(new URL("../public/" + INDEXNOW_KEY + ".txt", import.meta.url), "utf8").trim()).toBe(INDEXNOW_KEY);
  });

  it("lê URLs e idiomas do sitemap, só do próprio site", () => {
    const xml = `<urlset>
<url><loc>${site}/pt</loc><xhtml:link rel="alternate" hreflang="es" href="${site}/es"/><xhtml:link rel="alternate" hreflang="x-default" href="${site}/pt"/><lastmod>2026-12-30</lastmod></url>
<url><loc>${site}/pt/pontos/1</loc></url>
<url><loc>https://evil.example/pt</loc><xhtml:link rel="alternate" href="${site}/pt"/></url>
</urlset>`;
    expect(parseSitemap(xml, site)).toEqual([
      { path: "", urls: [site + "/pt", site + "/es"], lastmod: "2026-12-30" },
      { path: "/pontos/1", urls: [site + "/pt/pontos/1"], lastmod: null },
    ]);
  });

  it("envia o JSON do protocolo em lotes e não interrompe com erros", async () => {
    const log = vi.spyOn(console, "log").mockImplementation(() => {});
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    const fetcher = vi.fn()
      .mockResolvedValueOnce(new Response("", { status: 202 }))
      .mockRejectedValueOnce(new Error("timeout"))
      .mockResolvedValueOnce(new Response("erro", { status: 403 }));
    try {
      await expect(submitUrls(site, ["a", "b", "c", "d", "e", "a"].map((x) => site + "/" + x), { batchSize: 2, fetcher: fetcher as unknown as typeof fetch })).resolves.toBeUndefined();
      expect(fetcher).toHaveBeenCalledTimes(3);
      const [url, init] = fetcher.mock.calls[0] as [string, RequestInit];
      expect(url).toBe(INDEXNOW_ENDPOINT);
      expect(init.method).toBe("POST");
      expect(init.signal).toBeInstanceOf(AbortSignal);
      expect(JSON.parse(init.body as string)).toEqual({
        host: "qualpraia.vercel.app", key: INDEXNOW_KEY, keyLocation: site + "/" + INDEXNOW_KEY + ".txt",
        urlList: [site + "/a", site + "/b"],
      });
    } finally {
      log.mockRestore();
      warn.mockRestore();
    }
  });

  it("seleciona só páginas com conteúdo alterado", () => {
    const before: Snapshot = {
      points: [{ point_id: 1 }, { point_id: 2 }],
      ima: { report_number: "4", report_date: "2026-12-22", source_url: "https://example.com", entries: [{ point_id: 1 }, { point_id: 2 }] },
      weather: { points: [{ point_id: 1 }, { point_id: 2 }] },
      marine: { points: [{ point_id: 1 }, { point_id: 2 }] },
      status: { ima: { ok: true } },
    };
    const entries = ["", "/praias", "/pontos/1", "/pontos/2", "/blog/guia", "/feedback"].map((path) => ({ path, urls: [site + "/pt" + path], lastmod: null }));
    expect(changedPages(entries, before, structuredClone(before))).toEqual([]);
    const after = structuredClone(before);
    Object.assign(after.weather.points[1], { days: [] });
    expect(changedPages(entries, before, after).map((e) => e.path)).toEqual(["", "/praias", "/pontos/2"]);
  });
});

describe("verificação de buscadores", () => {
  it("não publica nada sem códigos válidos", () => {
    expect(siteVerification()).toBeUndefined();
    expect(siteVerification("", "  ")).toBeUndefined();
    expect(siteVerification('<meta name="google-site-verification">', '"><script>')).toBeUndefined();
  });
  it("publica Google e Bing", () => {
    expect(siteVerification(" abc_DEF-123 ", "0123ABCD")).toEqual({ google: "abc_DEF-123", other: { "msvalidate.01": "0123ABCD" } });
    expect(siteVerification(undefined, "0123ABCD")).toEqual({ other: { "msvalidate.01": "0123ABCD" } });
    expect(siteVerification("abc", undefined)).toEqual({ google: "abc" });
  });
});
