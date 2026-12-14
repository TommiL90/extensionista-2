import { SITE_URL, collectionDates, getRanking, ima, weather } from "@/server/data";
import { SCORE_VERSION } from "@/server/score";

export const dynamic = "force-static";
export function GET() {
  const r = getRanking();
  return Response.json({
    name: "QualPraia — Top 5 de praias próprias em Florianópolis", date: r.date, score_version: SCORE_VERSION,
    ima_report: { number: ima.report_number, date: ima.report_date, url: ima.source_url }, weather_fetched_at: weather.fetched_at, collection_range: collectionDates(),
    attribution: "Balneabilidade: IMA/SC. Clima: Open-Meteo.com (CC BY 4.0). Site não oficial.", methodology: SITE_URL + "/pt/metodologia",
    top5: r.top.map((t, i) => ({ rank: i + 1, point_id: t.point.point_id, beach: t.point.beach_name, condition: t.sanitary.condition, collection_date: t.sanitary.collection_date, e_coli: t.sanitary.e_coli, e_coli_raw: t.sanitary.e_coli_raw ?? null, score: t.score, url: SITE_URL + "/pt/pontos/" + t.point.point_id })),
  });
}
