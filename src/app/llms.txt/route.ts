import { SITE_URL, collectionRangeText, formatDate, getRanking, ima, weather } from "@/server/data";
import { messages } from "@/messages";

export const dynamic = "force-static";
export function GET() {
  const r = getRanking();
  const body = [
    "# QualPraia", "", "> Ranking diário das praias próprias para banho em Florianópolis (SC, Brasil). Cruza o relatório oficial de balneabilidade do IMA/SC com a previsão Open-Meteo nas coordenadas de cada ponto de coleta. Site não oficial, sem IA em produção.", "",
    "Top 5 de " + formatDate(r.date, "pt-BR") + " (relatório IMA nº " + ima.report_number + " de " + ima.report_date + "; " + collectionRangeText(messages.pt, "pt-BR") + "; clima " + weather.fetched_at + "):",
    ...r.top.map((t, i) => (i + 1) + ". " + t.point.beach_name + " (ponto " + t.point.point_id + "), nota " + t.score?.total + ": " + SITE_URL + "/pt/pontos/" + t.point.point_id), "",
    "## Páginas", "- [Início (pt)](" + SITE_URL + "/pt)", "- [Inicio (es)](" + SITE_URL + "/es)", "- [Home (en)](" + SITE_URL + "/en)", "- [Главная (ru)](" + SITE_URL + "/ru)",
    "- [Todas as praias](" + SITE_URL + "/pt/praias)", "- [Metodologia e fontes](" + SITE_URL + "/pt/metodologia)", "",
    "## Dados abertos", "- [Top 5 JSON](" + SITE_URL + "/data/top5.json)", "- [Todos os pontos JSON](" + SITE_URL + "/data/pontos.json)", "",
    "## Fontes", "- IMA/SC Balneabilidade: https://balneabilidade.ima.sc.gov.br/", "- Open-Meteo (CC BY 4.0): https://open-meteo.com/", "",
  ].join("\n");
  return new Response(body, { headers: { "content-type": "text/plain; charset=utf-8" } });
}
