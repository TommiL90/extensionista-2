import { getFreshness, ima, status, weather } from "@/server/data";

export const dynamic = "force-dynamic";
export function GET() {
  const f = getFreshness();
  return Response.json({ ok: !f.imaStale && !f.weatherStale, ima: { report: ima.report_number, report_date: ima.report_date, hash: ima.hash, stale: f.imaStale, ...status.ima }, weather: { fetched_at: weather.fetched_at, stale: f.weatherStale, ...status.weather }, points: ima.entries.length });
}
