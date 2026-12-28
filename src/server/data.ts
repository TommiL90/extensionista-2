import "server-only";
import pointsJson from "../../data/points.json";
import imaJson from "../../data/ima-snapshot.json";
import weatherJson from "../../data/weather.json";
import marineJson from "../../data/marine.json";
import statusJson from "../../data/status.json";
import trafficJson from "../../data/traffic-peaks.json";
import { rankDay } from "./ranking";
import { computeFreshness, marineIsStale, todayInFloripa } from "./freshness";
import { isLagoon, shoreBearing } from "./shore";
import { waveKnown, type ScoreContext } from "./score";
import { collectionRange, isSingleDate, type CollectionRange } from "./collection";
import type { ImaSnapshot, MarineSnapshot, PipelineStatus, Point, WeatherSnapshot } from "@/lib/types";
import { fmt, type Messages } from "@/messages";
import { safeSiteUrl } from "@/lib/safe-url";

export const points = pointsJson as Point[];
export const ima = imaJson as unknown as ImaSnapshot;
export const weather = weatherJson as unknown as WeatherSnapshot;
export const marine = marineJson as unknown as MarineSnapshot;
export const status = statusJson as PipelineStatus;
export const traffic = trafficJson as { note: string; source: string; corridors: { id: string; name: string; zones: string[]; peaks: { when: string; hours: string }[] }[] };
export const SITE_URL = safeSiteUrl(process.env.NEXT_PUBLIC_SITE_URL, "https://qualpraia.vercel.app");

/** Dia do ranking: hoje em Florianópolis, ou o primeiro dia disponível no snapshot de clima. */
export function rankingDate(now = new Date()): string {
  const today = todayInFloripa(now);
  const days = weather.points[0]?.days.map((d) => d.date) ?? [];
  return days.includes(today) ? today : days[0] ?? today;
}

export function marineStale(now = new Date()) {
  return marineIsStale(status, marine.fetched_at, now);
}

const marineIndex = new Map(marine.points.map((m) => [m.point_id, m]));

/** Ondas utilizáveis: falha ou dado velho ⇒ null (fail-closed). Lagoas não usam ondas oceânicas. */
export function usableMarine(pointId: number, date: string) {
  if (marineStale()) return null;
  const p = points.find((x) => x.point_id === pointId);
  if (p && isLagoon(p)) return null;
  const d = marineIndex.get(pointId)?.days.find((x) => x.date === date) ?? null;
  return d && d.wave_available !== false ? d : null;
}

const marineDays = new Set(
  points.filter((p) => !isLagoon(p)).flatMap((p) =>
    (marineIndex.get(p.point_id)?.days ?? []).filter((d) => waveKnown(d)).map((d) => d.date),
  ),
);

export function scoreContext(p: Point, date: string): ScoreContext {
  return {
    shoreBearing: shoreBearing(p),
    sea: usableMarine(p.point_id, date),
    lagoon: isLagoon(p),
    marineDegraded: marineStale() || !marineDays.has(date),
  };
}

export function getRanking(date = rankingDate()) {
  return rankDay(points, ima.entries, weather.points, date, scoreContext);
}

export function getFreshness(now = new Date()) {
  return computeFreshness(status, ima.report_date, weather.fetched_at, now);
}

export const latestCollection = () => ima.entries.map((e) => e.collection_date).filter(Boolean).sort().at(-1) as string;

/** Menor e maior data de coleta entre os pontos (cada ponto com sua própria última coleta). */
export const collectionDates = (): CollectionRange | null => collectionRange(ima.entries);

/** "dd/mm" localizado, para intervalos de coleta. */
export function formatDayMonth(iso: string, locale: string) {
  // alguns idiomas (es) ignoram "2-digit"; força zero à esquerda para ficar "07/12"
  return new Intl.DateTimeFormat(locale, { day: "2-digit", month: "2-digit", timeZone: "UTC" })
    .formatToParts(new Date(iso + "T12:00:00Z"))
    .map((p) => (p.type === "day" || p.type === "month" ? p.value.padStart(2, "0") : p.value))
    .join("");
}

/** Texto do intervalo: data única se todos os pontos coincidem, senão "Coletas de X a Y". */
export function collectionRangeText(m: Messages, locale: string, range: CollectionRange | null = collectionDates()): string {
  if (!range) return m.notAvailable;
  if (isSingleDate(range)) return fmt(m.collectionSingle, { date: formatDate(range.from, locale) });
  return fmt(m.collectionRange, { from: formatDayMonth(range.from, locale), to: formatDayMonth(range.to, locale) });
}

export function formatDate(iso: string, locale: string) {
  return new Intl.DateTimeFormat(locale, { day: "2-digit", month: "2-digit", year: "numeric", timeZone: "UTC" }).format(new Date(iso + "T12:00:00Z"));
}
export function formatDateTime(iso: string, locale: string) {
  return new Intl.DateTimeFormat(locale, { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit", timeZone: "America/Sao_Paulo" }).format(new Date(iso));
}
export function weekday(iso: string, locale: string) {
  return new Intl.DateTimeFormat(locale, { weekday: "short", day: "2-digit", timeZone: "UTC" }).format(new Date(iso + "T12:00:00Z"));
}
export const wazeUrl = (lat: number, lng: number) => "https://waze.com/ul?ll=" + lat + "," + lng + "&navigate=yes&utm_source=qualpraia";
export const gmapsUrl = (lat: number, lng: number, origin?: { lat: number; lng: number }) =>
  "https://www.google.com/maps/dir/?api=1&destination=" + lat + "," + lng + "&travelmode=driving" + (origin ? "&origin=" + origin.lat + "," + origin.lng : "");
