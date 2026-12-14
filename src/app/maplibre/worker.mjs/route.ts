import { readFileSync } from "node:fs";
import { join } from "node:path";

// Worker do MapLibre servido do próprio domínio (antes vinha do unpkg): sem código de terceiros em runtime
// e CSP sem hosts de CDN. Gerado no build a partir da versão instalada em node_modules.
export const dynamic = "force-static";

export function GET() {
  const code = readFileSync(join(process.cwd(), "node_modules/maplibre-gl/dist/maplibre-gl-worker.mjs"), "utf8");
  return new Response(code, { headers: { "Content-Type": "text/javascript; charset=utf-8", "Cache-Control": "public, max-age=86400, stale-while-revalidate=604800" } });
}
