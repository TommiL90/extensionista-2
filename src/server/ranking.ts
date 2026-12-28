import "server-only";
import { comfortScore, GUST_WARNING_KMH, weatherComplete, type ScoreBreakdown, type ScoreContext } from "./score";
import type { DayWeather, Point, PointWeather, SanitaryEntry, Zone } from "@/lib/types";

export interface RankedPoint {
  point: Point;
  sanitary: SanitaryEntry;
  day: DayWeather | null;
  score: ScoreBreakdown | null;
  gustWarning: boolean;
}

export interface RankingResult { date: string; top: RankedPoint[]; all: RankedPoint[]; incomplete: boolean }

/** Junta pontos + snapshot sanitário + clima de um dia e calcula o score de cada ponto. */
export type ContextFor = (point: Point, date: string) => ScoreContext;

export function scorePoints(points: Point[], sanitary: SanitaryEntry[], weather: PointWeather[], date: string, context?: ContextFor): RankedPoint[] {
  const san = new Map(sanitary.map((s) => [s.point_id, s]));
  const wx = new Map(weather.map((w) => [w.point_id, w]));
  return points
    .filter((p) => san.has(p.point_id))
    .map((p) => {
      const s = san.get(p.point_id)!;
      const day = wx.get(p.point_id)?.days.find((d) => d.date === date) ?? null;
      const score = day && weatherComplete(day) && s.condition === "PROPRIA" ? comfortScore(day, s.e_coli, s.history.map((h) => h.e_coli), context?.(p, date)) : null;
      return { point: p, sanitary: s, day, score, gustWarning: !!day && day.gust_max >= GUST_WARNING_KMH };
    });
}

/**
 * Ordem: score (inteiro) desc → menor E. coli → coleta mais recente → diversidade de zona → número do ponto.
 * Filtro duro: só pontos PRÓPRIOS com previsão. Máximo 1 ponto por praia.
 */
export function compareRanked(a: RankedPoint, b: RankedPoint): number {
  const sa = a.score?.total ?? -1, sb = b.score?.total ?? -1;
  if (sa !== sb) return sb - sa;
  const ea = a.sanitary.e_coli ?? Number.POSITIVE_INFINITY, eb = b.sanitary.e_coli ?? Number.POSITIVE_INFINITY;
  if (ea !== eb) return ea - eb;
  const da = a.sanitary.collection_date ?? "", db = b.sanitary.collection_date ?? "";
  if (da !== db) return da < db ? 1 : -1;
  return a.point.point_id - b.point.point_id;
}

export function buildTop5(ranked: RankedPoint[], size = 5): RankedPoint[] {
  const eligible = ranked.filter((r) => r.sanitary.condition === "PROPRIA" && r.score).sort(compareRanked);
  const top: RankedPoint[] = [];
  const beaches = new Set<string>();
  const pool = [...eligible];
  while (top.length < size && pool.length) {
    const zones = new Set<Zone>(top.map((t) => t.point.zone));
    const head = pool.find((r) => !beaches.has(r.point.beach_id));
    if (!head) break;
    // diversidade: entre empatados (mesmo score, E. coli e data), prefere zona ainda não representada
    const tied = pool.filter((r) => !beaches.has(r.point.beach_id) && compareTie(r, head));
    const pick = tied.find((r) => !zones.has(r.point.zone)) ?? head;
    top.push(pick);
    beaches.add(pick.point.beach_id);
    pool.splice(pool.indexOf(pick), 1);
  }
  return top;
}

function compareTie(a: RankedPoint, b: RankedPoint) {
  return a.score?.total === b.score?.total && a.sanitary.e_coli === b.sanitary.e_coli && a.sanitary.collection_date === b.sanitary.collection_date;
}

export function rankDay(points: Point[], sanitary: SanitaryEntry[], weather: PointWeather[], date: string, context?: ContextFor): RankingResult {
  const all = scorePoints(points, sanitary, weather, date, context);
  const top = buildTop5(all);
  return { date, top, all, incomplete: top.length < 5 };
}
