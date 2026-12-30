/**
 * Avisa o IndexNow (Bing, Yandex e outros; o Google não participa) sobre URLs do site.
 * Uso: bun run indexnow [--dry-run] [--wait] [--since=<commit>]
 * --dry-run: só mostra o que seria enviado. --wait: espera o deploy publicar os dados locais.
 * --since: envia só as páginas cujos dados mudaram desde esse commit.
 * Somente servidor/CI. Erros são registrados e o processo termina com código 0.
 */
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { posts } from "../src/content/posts";
import { safeSiteUrl } from "../src/lib/safe-url";

// Chave pública por definição: o mesmo valor fica em public/<chave>.txt.
export const INDEXNOW_KEY = "9cb0398fdd004c3da9f6c26d77581c8e";
export const INDEXNOW_ENDPOINT = "https://api.indexnow.org/indexnow";
const DEFAULT_SITE = "https://qualpraia.vercel.app";
const BATCH_SIZE = 1000; // o protocolo aceita até 10.000 URLs por POST
const TIMEOUT_MS = 15_000;
const WAIT_MS = 8 * 60_000;
const POLL_MS = 15_000;
const ROOT = new URL("../", import.meta.url);

export type SitemapEntry = { path: string; urls: string[]; lastmod: string | null };

function decodeXml(s: string): string {
  return s.replace(/&(amp|lt|gt|quot|apos|#\d+|#x[\da-f]+);/gi, (all, e: string) => {
    const named: Record<string, string> = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'" };
    if (e[0] === "#") {
      const n = e[1].toLowerCase() === "x" ? parseInt(e.slice(2), 16) : parseInt(e.slice(1), 10);
      return n <= 0x10ffff ? String.fromCodePoint(n) : all;
    }
    return named[e.toLowerCase()] ?? all;
  });
}

/** Lê <loc> e as versões em outros idiomas (hreflang), só do próprio site. */
export function parseSitemap(xml: string, site: string): SitemapEntry[] {
  const origin = new URL(site).origin;
  const entries: SitemapEntry[] = [];
  for (const block of xml.matchAll(/<url>([\s\S]*?)<\/url>/g)) {
    const body = block[1];
    const loc = body.match(/<loc>\s*([\s\S]*?)\s*<\/loc>/)?.[1];
    if (!loc) continue;
    const alternates = [...body.matchAll(/<[\w-]+:link\b[^>]*\bhref="([^"]*)"/g)].map((m) => m[1]);
    const urls: string[] = [];
    let primary: URL;
    try { primary = new URL(decodeXml(loc)); } catch { continue; }
    if (primary.origin !== origin || primary.username || primary.password) continue;
    for (const raw of [loc, ...alternates]) {
      try {
        const u = new URL(decodeXml(raw));
        if (u.origin === origin && !u.username && !u.password && !urls.includes(u.href)) urls.push(u.href);
      } catch {
        // URL inválida: ignora
      }
    }
    const path = primary.pathname.replace(/^\/(pt|es|en|ru)(?=\/|$)/, "").replace(/\/$/, "");
    entries.push({ path, urls, lastmod: body.match(/<lastmod>\s*([^<]*?)\s*<\/lastmod>/)?.[1] ?? null });
  }
  return entries;
}

type Item = { point_id: number };
export type Snapshot = {
  points: Item[];
  ima: { report_number: string; report_date: string; source_url: string; entries: Item[] };
  weather: { points: Item[] };
  marine: { points: Item[] };
  status: Record<string, { ok?: boolean } | undefined>;
};
const FILES = {
  points: "data/points.json",
  ima: "data/ima-snapshot.json",
  weather: "data/weather.json",
  marine: "data/marine.json",
  status: "data/status.json",
} as const;

function localFile(file: string): string {
  return readFileSync(new URL(file, ROOT), "utf8");
}
function parseSnapshot(read: (file: string) => string): Snapshot {
  const p = (k: keyof typeof FILES) => JSON.parse(read(FILES[k]));
  return { points: p("points"), ima: p("ima"), weather: p("weather"), marine: p("marine"), status: p("status") };
}
const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);
const statuses = (s: Snapshot) => Object.fromEntries(Object.entries(s.status).map(([k, v]) => [k, v?.ok]));

const linkedPosts = new Map(posts.filter((p) => p.beachPointId !== undefined).map((p) => [
  (p.kind === "blog" ? "/blog/" : "/recomendacoes/") + p.slug, String(p.beachPointId),
]));

/** Compara o conteúdo, ignorando horários de consulta: só carimbos novos não justificam novo rastreamento. */
export function changedPages(entries: SitemapEntry[], before: Snapshot, after: Snapshot): SitemapEntry[] {
  const index = (items: Item[]) => new Map(items.map((x) => [String(x.point_id), x]));
  const pairs = [
    [index(before.points), index(after.points)],
    [index(before.ima.entries), index(after.ima.entries)],
    [index(before.weather.points), index(after.weather.points)],
    [index(before.marine.points), index(after.marine.points)],
  ] as const;
  const pointChanged = new Set<string>();
  for (const [a, b] of pairs) {
    for (const id of new Set([...a.keys(), ...b.keys()])) {
      if (!same(a.get(id), b.get(id))) pointChanged.add(id);
    }
  }
  const report = (s: Snapshot) => [s.ima.report_number, s.ima.report_date, s.ima.source_url];
  const reportChanged = !same(report(before), report(after));
  const statusChanged = !same(statuses(before), statuses(after));
  const anyChanged = pointChanged.size > 0 || reportChanged || statusChanged;

  return entries.filter(({ path }) => {
    const point = path.match(/^\/pontos\/([^/]+)$/);
    if (point) return reportChanged || statusChanged || pointChanged.has(point[1]);
    if (path === "" || path === "/praias") return anyChanged;
    if (path === "/metodologia") return reportChanged;
    const linked = linkedPosts.get(path);
    if (linked) return pointChanged.has(linked);
    return false;
  });
}

function git(args: string[]): string {
  return execFileSync("git", args, { cwd: ROOT, encoding: "utf8", maxBuffer: 20 * 1024 * 1024, stdio: ["ignore", "pipe", "pipe"] });
}

async function getText(url: string): Promise<string> {
  const res = await fetch(url, { signal: AbortSignal.timeout(TIMEOUT_MS), cache: "no-store", redirect: "error", headers: { "Cache-Control": "no-cache" } });
  if (!res.ok) throw new Error(url + " HTTP " + res.status);
  return res.text();
}

export async function submitUrls(site: string, urls: string[], opts: { batchSize?: number; fetcher?: typeof fetch } = {}): Promise<void> {
  const key = INDEXNOW_KEY;
  const size = Math.min(opts.batchSize ?? BATCH_SIZE, 10_000);
  const fetcher = opts.fetcher ?? fetch;
  const unique = [...new Set(urls)];
  for (let i = 0, n = 1; i < unique.length; i += size, n++) {
    const urlList = unique.slice(i, i + size);
    try {
      const res = await fetcher(INDEXNOW_ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json; charset=utf-8" },
        body: JSON.stringify({ host: new URL(site).host, key, keyLocation: site + "/" + key + ".txt", urlList }),
        signal: AbortSignal.timeout(TIMEOUT_MS),
      });
      console.log("[indexnow] lote " + n + ": " + urlList.length + " URLs, HTTP " + res.status);
      if (res.status === 429) {
        console.warn("[indexnow] limite de envios atingido; demais lotes cancelados.");
        return;
      }
      if (res.status !== 200 && res.status !== 202) {
        console.warn("[indexnow] envio não aceito:", (await res.text()).slice(0, 300));
      }
    } catch (e) {
      console.warn("[indexnow] falha no lote " + n + ":", String(e));
    }
  }
}

async function loadLive(site: string, wait: boolean): Promise<SitemapEntry[]> {
  const keyLocation = site + "/" + INDEXNOW_KEY + ".txt";
  const weather = JSON.parse(localFile(FILES.weather)) as { fetched_at: string };
  const ima = JSON.parse(localFile(FILES.ima)) as { fetched_at: string };
  const deadline = Date.now() + (wait ? WAIT_MS : 0);
  let lastError = "";
  for (;;) {
    try {
      const [key, xml] = await Promise.all([getText(keyLocation), getText(site + "/sitemap.xml")]);
      if (key.trim() !== INDEXNOW_KEY) throw new Error("arquivo da chave publicado não confere");
      const entries = parseSitemap(xml, site);
      if (!entries.length) throw new Error("sitemap sem URLs do site");
      if (wait) {
        const home = entries.find((e) => e.path === "");
        const praias = entries.find((e) => e.path === "/praias");
        if (home?.lastmod !== weather.fetched_at || praias?.lastmod !== ima.fetched_at) {
          throw new Error("o sitemap ainda não tem os dados desta atualização");
        }
      }
      return entries;
    } catch (e) {
      lastError = String(e);
      if (Date.now() + POLL_MS > deadline) break;
      console.log("[indexnow] aguardando deploy:", lastError);
      await new Promise((r) => setTimeout(r, POLL_MS));
    }
  }
  throw new Error(lastError || "site indisponível");
}

async function main(): Promise<void> {
  const site = safeSiteUrl(process.env.NEXT_PUBLIC_SITE_URL, DEFAULT_SITE);
  const args = process.argv.slice(2);
  const dryRun = args.includes("--dry-run");
  const since = args.find((a) => a.startsWith("--since="))?.slice("--since=".length);
  let selection: ((entries: SitemapEntry[]) => SitemapEntry[]) | null = null;

  if (since !== undefined) {
    if (!/^[\da-f]{7,40}$/i.test(since)) throw new Error("--since precisa ser um hash de commit");
    const before = parseSnapshot((f) => git(["show", since + ":" + f]));
    const after = parseSnapshot(localFile);
    selection = (entries) => changedPages(entries, before, after);
    // Sem mudanças relevantes, nem espera o deploy.
    const sample: SitemapEntry[] = ["", "/praias", "/metodologia",
      ...after.points.map((p) => "/pontos/" + p.point_id)].map((path) => ({ path, urls: [], lastmod: null }));
    if (!selection(sample).length) {
      console.log("[indexnow] nenhum conteúdo mudou; nada a enviar.");
      return;
    }
  }

  let entries = dryRun
    ? parseSitemap(await getText(site + "/sitemap.xml"), site)
    : await loadLive(site, args.includes("--wait"));
  if (selection) entries = selection(entries);
  const urls = [...new Set(entries.flatMap((e) => e.urls))];
  if (dryRun) {
    console.log("[indexnow] simulação: " + urls.length + " URLs para " + new URL(site).host);
    console.log(urls.slice(0, 10).join("\n"));
    return;
  }
  if (!urls.length) {
    console.log("[indexnow] nenhuma URL para enviar.");
    return;
  }
  await submitUrls(site, urls);
}

if (import.meta.main) {
  main()
    .catch((e) => console.warn("[indexnow] erro:", e instanceof Error ? e.message : String(e)))
    .finally(() => { process.exitCode = 0; });
}
