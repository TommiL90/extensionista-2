import { formatDate, getRanking, latestCollection } from "./data";
import { fmt, htmlLang, messages, type Locale } from "@/messages";

/** Legenda e texto alternativo por template (sem IA). */
export function instagramTexts(locale: Locale) {
  const m = messages[locale];
  const lang = htmlLang[locale];
  const rank = getRanking();
  const date = formatDate(rank.date, lang);
  const collection = formatDate(latestCollection(), lang);
  const list = rank.top.map((t, i) => (i + 1) + ". " + t.point.beach_name + " (" + m.point + " " + t.point.point_id + ") — " + m.score + " " + t.score?.total).join("\n");
  return {
    rank, date, collection,
    caption: fmt(m.igCaptionTpl, { date, collection, list }),
    alt: fmt(m.igAltTpl, { date, collection, list: rank.top.map((t) => t.point.beach_name).join(", ") }),
  };
}
