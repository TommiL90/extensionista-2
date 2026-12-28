import { SITE_URL, collectionRangeText, formatDate, getRanking, ima, weather } from "@/server/data";
import { locales, messages } from "@/messages";
import { posts } from "@/content/posts";

export const dynamic = "force-static";
export function GET() {
  const r = getRanking();
  const body = [
    "# QualPraia", "", "> Ranking diário das praias próprias para banho em Florianópolis (SC, Brasil). Cruza o relatório oficial de balneabilidade do IMA/SC com a previsão Open-Meteo nas coordenadas de cada ponto de coleta. Site não oficial, sem IA em produção.", "",
    "Top 5 de " + formatDate(r.date, "pt-BR") + " (relatório IMA nº " + ima.report_number + " de " + ima.report_date + "; " + collectionRangeText(messages.pt, "pt-BR") + "; clima " + weather.fetched_at + "):",
    ...r.top.map((t, i) => (i + 1) + ". " + t.point.beach_name + " (ponto " + t.point.point_id + "), nota " + t.score?.total + ": " + SITE_URL + "/pt/pontos/" + t.point.point_id), "",
    "## Páginas", "- [Início (pt)](" + SITE_URL + "/pt)", "- [Inicio (es)](" + SITE_URL + "/es)", "- [Home (en)](" + SITE_URL + "/en)", "- [Главная (ru)](" + SITE_URL + "/ru)",
    "- [Todas as praias](" + SITE_URL + "/pt/praias)", "- [Metodologia e fontes](" + SITE_URL + "/pt/metodologia)", "",
    "## Guias para visitantes",
    ...posts.filter((p) => p.kind === "blog").map((p) => "- [" + p.t.pt.title + "](" + SITE_URL + "/pt/blog/" + p.slug + "): " + p.t.pt.summary + " (" + locales.filter((l) => l !== "pt").map((l) => "[" + l + "](" + SITE_URL + "/" + l + "/blog/" + p.slug + ")").join(", ") + ")"), "",
    "## Dados abertos", "- [Top 5 JSON](" + SITE_URL + "/data/top5.json)", "- [Todos os pontos JSON](" + SITE_URL + "/data/pontos.json)", "",
    "## Fontes", "- IMA/SC Balneabilidade: https://balneabilidade.ima.sc.gov.br/", "- Open-Meteo (CC BY 4.0): https://open-meteo.com/", "- Open-Meteo Marine: https://open-meteo.com/en/docs/marine-weather-api", "",
  ].join("\n");
  return new Response(body, { headers: { "content-type": "text/plain; charset=utf-8" } });
}
