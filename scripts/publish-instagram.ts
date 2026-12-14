/**
 * Publicação diária do Top 5 no Instagram — 100% determinística, sem IA e sem Muse.
 * Executado pelo cron do GitHub Actions (.github/workflows/instagram-post.yml) às 07:30
 * (America/Sao_Paulo), depois do refresh de dados das 07:00 e do redeploy na Vercel.
 *
 * Fluxo: legenda + texto alternativo por template (src/server/instagram.ts) e imagem
 * pública já gerada pelo site (/api/instagram/pt) -> Instagram Graph API
 * (criar container -> aguardar processamento -> publicar).
 *
 * Idempotente: registra cada post em data/instagram-posts.json e não repete o dia.
 * Sem secrets configurados, apenas registra o skip e sai com sucesso, para o cron
 * não falhar antes da configuração da conta (ver docs/INSTAGRAM-AUTOMACAO.md).
 *
 * Uso: bun run instagram:publish [-- --dry-run]
 */
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { instagramTexts } from "../src/server/instagram";
import { todayInFloripa } from "../src/server/freshness";

const GRAPH = "https://graph.facebook.com/v21.0";
const STATE = new URL("../data/instagram-posts.json", import.meta.url);
const log = (...a: unknown[]) => console.log("[instagram]", ...a);

interface PostRecord { date: string; locale: string; media_id: string; posted_at: string }

async function graph(path: string, params: Record<string, string>): Promise<Record<string, unknown>> {
  const r = await fetch(GRAPH + path, { method: "POST", body: new URLSearchParams(params) });
  const json = (await r.json()) as Record<string, unknown>;
  if (!r.ok) throw new Error(path + " HTTP " + r.status + ": " + JSON.stringify(json).slice(0, 300));
  return json;
}

async function main(): Promise<void> {
  const dryRun = process.argv.includes("--dry-run") || process.env.DRY_RUN === "true";
  const locale = "pt" as const;
  const date = todayInFloripa();
  const site = (process.env.NEXT_PUBLIC_SITE_URL ?? "https://qualpraia.vercel.app").replace(/\/$/, "");
  // cache-bust por data: garante que a Meta busque a imagem do dia, não uma cópia antiga
  const imageUrl = site + "/api/instagram/" + locale + "?d=" + date;
  const { caption, alt, rank } = instagramTexts(locale);

  if (rank.top.length < 5) throw new Error("Top 5 incompleto (" + rank.top.length + " pontos); não publicar.");

  const state: PostRecord[] = existsSync(STATE) ? JSON.parse(readFileSync(STATE, "utf8")) : [];
  if (state.some((p) => p.date === date && p.locale === locale)) {
    log("já publicado hoje (" + date + "); nada a fazer.");
    return;
  }

  if (dryRun) {
    log("DRY-RUN — nada será publicado.");
    log("imagem:", imageUrl);
    log("legenda:\n" + caption);
    log("texto alternativo:", alt);
    return;
  }

  const token = process.env.INSTAGRAM_ACCESS_TOKEN;
  const igUserId = process.env.INSTAGRAM_USER_ID;
  if (!token || !igUserId) {
    log("INSTAGRAM_ACCESS_TOKEN/INSTAGRAM_USER_ID não configurados; skip (ver docs/INSTAGRAM-AUTOMACAO.md).");
    return;
  }

  const container = await graph("/" + igUserId + "/media", {
    image_url: imageUrl, caption, alt_text: alt, access_token: token,
  });
  const containerId = String(container.id);
  log("container criado:", containerId);

  for (let attempt = 0; attempt < 24; attempt++) {
    const r = await fetch(GRAPH + "/" + containerId + "?fields=status_code&access_token=" + encodeURIComponent(token));
    const json = (await r.json()) as { status_code?: string };
    if (json.status_code === "FINISHED") break;
    if (json.status_code === "ERROR" || json.status_code === "EXPIRED") {
      throw new Error("Container " + containerId + " falhou: " + json.status_code);
    }
    if (attempt === 23) throw new Error("Container " + containerId + " não ficou pronto a tempo.");
    await new Promise((resolve) => setTimeout(resolve, 5000));
  }

  const published = await graph("/" + igUserId + "/media_publish", {
    creation_id: containerId, access_token: token,
  });
  const mediaId = String(published.id);
  state.push({ date, locale, media_id: mediaId, posted_at: new Date().toISOString() });
  writeFileSync(STATE, JSON.stringify(state, null, 2) + "\n");
  log("publicado:", mediaId);
}

main().catch((e) => {
  console.error("[instagram] erro:", e instanceof Error ? e.message : e);
  process.exit(1);
});
