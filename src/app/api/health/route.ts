import { getFreshness, ima, status, weather } from "@/server/data";

export const dynamic = "force-dynamic";
// Só sinais de saúde públicos: sem mensagens de erro do pipeline nem hashes internos.
export function GET() {
  const f = getFreshness();
  const pick = (s: { ok: boolean; last_success_at: string | null } | undefined) => ({ ok: s?.ok ?? false, last_success_at: s?.last_success_at ?? null });
  return Response.json(
    { ok: !f.imaStale && !f.weatherStale, ima: { report: ima.report_number, report_date: ima.report_date, stale: f.imaStale, ...pick(status.ima) }, weather: { fetched_at: weather.fetched_at, stale: f.weatherStale, ...pick(status.weather) }, points: ima.entries.length },
    { headers: { "Cache-Control": "no-store" } },
  );
}
