import "server-only";
import { isStorm } from "./storm";
import { collectionRange, isSingleDate } from "./collection";
import { formatDate, formatDayMonth, getRanking } from "./data";
import { fmt, htmlLang, messages, type Locale } from "@/messages";

/** Legenda e texto alternativo por template (sem IA). Cada ponto do Top 5 leva a data da sua própria coleta. */
export function instagramTexts(locale: Locale) {
  const m = messages[locale];
  const lang = htmlLang[locale];
  const rank = getRanking();
  const date = formatDate(rank.date, lang);
  const own = (d: string | null) => (d ? formatDate(d, lang) : m.notAvailable);
  // intervalo só entre os pontos do Top 5 mostrados na imagem
  const topRange = collectionRange(rank.top.map((t) => t.sanitary));
  const collection = !topRange ? m.notAvailable : isSingleDate(topRange) ? formatDate(topRange.from, lang) : formatDayMonth(topRange.from, lang) + "–" + formatDayMonth(topRange.to, lang);
  const warning = (t: (typeof rank.top)[number]) => t.day && isStorm(t.day.weather_code) ? " · " + m.ranking.storm : "";
  const list = rank.top.map((t, i) => (i + 1) + ". " + t.point.beach_name + " (" + m.point + " " + t.point.point_id + ") — " + m.score + " " + t.score?.total + " · " + m.collection + ": " + own(t.sanitary.collection_date) + warning(t)).join("\n");
  return {
    rank, date, collection, own,
    caption: fmt(m.igCaptionTpl, { date, collection, list }),
    alt: fmt(m.igAltTpl, { date, collection, list }),
  };
}
