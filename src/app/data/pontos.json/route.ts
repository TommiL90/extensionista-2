import { collectionDates, getRanking, ima, weather } from "@/server/data";

export const dynamic = "force-static";
export function GET() {
  const r = getRanking();
  return Response.json({
    date: r.date, ima_report: { number: ima.report_number, date: ima.report_date, url: ima.source_url }, weather_fetched_at: weather.fetched_at, collection_range: collectionDates(),
    attribution: "Balneabilidade: IMA/SC. Clima: Open-Meteo.com (CC BY 4.0). Coordenadas lidas do mapa público do IMA (não oficiais).",
    points: r.all.map((x) => ({ ...x.point, condition: x.sanitary.condition, collection_date: x.sanitary.collection_date, e_coli: x.sanitary.e_coli, e_coli_raw: x.sanitary.e_coli_raw ?? null, score: x.score?.total ?? null, today: x.day })),
  });
}
