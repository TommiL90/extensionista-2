import "server-only";
import type { DayWeather } from "@/lib/types";

/**
 * Score de conforto QualPraia — versão 1.1.0 (função pura, sem IA).
 * 1.1.0: regra neutra (50) para componente de água sem E. coli numérico.
 * Pesos definidos pelo autor (13/12/2026):
 *   água 35% · vento e rajadas 35% · chuva 20% · temperatura 5% · nuvens/UV 5%
 */
export const SCORE_VERSION = "1.1.0";
export const WEIGHTS = { water: 0.35, wind: 0.35, rain: 0.2, temp: 0.05, sky: 0.05 } as const;

const clamp = (v: number, lo = 0, hi = 100) => Math.min(hi, Math.max(lo, v));
/** 100 quando v<=good, 0 quando v>=bad, linear entre os dois. */
const linear = (v: number, good: number, bad: number) => clamp(((bad - v) / (bad - good)) * 100);

/**
 * Qualidade da água entre pontos próprios: E. coli da última coleta (70%) +
 * histórico de 5 coletas (30%).
 * Regra neutra para dado ausente (13/12/2026): componente sem valor numérico
 * vale 50 — nem nota máxima (vantagem indevida sobre pontos medidos) nem zero
 * (punição por falta de dado). Valores censurados do IMA ("<10", ">24196")
 * chegam aqui já convertidos ao limite pelo parser, com o texto original
 * preservado para exibição; só formato desconhecido/ausente cai no neutro.
 */
export const MISSING_WATER_COMPONENT = 50;
export function waterSubscore(eColi: number | null, history: (number | null)[]): number {
  const last = eColi == null
    ? MISSING_WATER_COMPONENT
    : eColi <= 100 ? 100 : eColi >= 800 ? 0 : clamp((1 - Math.log10(eColi / 100) / Math.log10(8)) * 100);
  const valid = history.filter((h): h is number => h != null);
  const hist = valid.length ? (valid.filter((h) => h <= 800).length / valid.length) * 100 : MISSING_WATER_COMPONENT;
  return 0.7 * last + 0.3 * hist;
}

export function windSubscore(d: Pick<DayWeather, "wind_mean" | "gust_max">): number {
  return 0.6 * linear(d.wind_mean, 10, 35) + 0.4 * linear(d.gust_max, 20, 55);
}

export function rainSubscore(d: Pick<DayWeather, "precip_sum" | "precip_prob_max">): number {
  return 0.5 * linear(d.precip_sum, 0, 10) + 0.5 * linear(d.precip_prob_max, 0, 100);
}

export function tempSubscore(d: Pick<DayWeather, "apparent_mean">): number {
  const t = d.apparent_mean;
  if (t >= 24 && t <= 30) return 100;
  return clamp(100 - (t < 24 ? 24 - t : t - 30) * 10);
}

export function skySubscore(d: Pick<DayWeather, "cloud_mean" | "uv_max">): number {
  const uv = d.uv_max <= 8 ? 100 : clamp(100 - (d.uv_max - 8) * 25);
  return 0.7 * (100 - clamp(d.cloud_mean)) + 0.3 * uv;
}

export interface ScoreBreakdown { total: number; water: number; wind: number; rain: number; temp: number; sky: number }

/** Score inteiro 0–100. Arredondado para não desempatar com decimais fictícios da grade. */
export function comfortScore(day: DayWeather, eColi: number | null, history: (number | null)[]): ScoreBreakdown {
  const water = waterSubscore(eColi, history);
  const wind = windSubscore(day);
  const rain = rainSubscore(day);
  const temp = tempSubscore(day);
  const sky = skySubscore(day);
  const total = Math.round(water * WEIGHTS.water + wind * WEIGHTS.wind + rain * WEIGHTS.rain + temp * WEIGHTS.temp + sky * WEIGHTS.sky);
  const r = (n: number) => Math.round(n);
  return { total, water: r(water), wind: r(wind), rain: r(rain), temp: r(temp), sky: r(sky) };
}

export const GUST_WARNING_KMH = 40;
