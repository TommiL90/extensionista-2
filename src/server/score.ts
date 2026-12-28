import "server-only";
import type { DayMarine, DayWeather } from "@/lib/types";

/**
 * Score de conforto QualPraia — versão 2.0.0 (função pura, sem IA).
 * Perfil de banho em família (28/12/2026):
 *   água 30% · ondas 25% · vento e direção 20% · chuva 15% · temperatura 7% · nuvens/UV 3%
 * 1.1.0: regra neutra (50) para componente de água sem E. coli numérico.
 */
export const SCORE_VERSION = "2.0.0";
export const WEIGHTS = { water: 0.3, waves: 0.25, wind: 0.2, rain: 0.15, temp: 0.07, sky: 0.03 } as const;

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

export type WindRelation = "calm" | "onshore" | "offshore" | "cross" | "unknown";
export type SeaInput = Pick<DayMarine, "wave_max" | "wave_period_max" | "wave_available"> | null | undefined;
export interface ScoreContext {
  /** Direção aproximada para a qual a praia olha, em direção ao mar (0 = norte, 90 = leste). */
  shoreBearing?: number | null;
  sea?: SeaInput;
  lagoon?: boolean;
  /** Previsão marinha indisponível: lagoas e praias recebem o mesmo componente neutro. */
  marineDegraded?: boolean;
}

function windRelation(speed: number, cos: number): WindRelation {
  if (speed < 8) return "calm";
  if (cos >= 0.5 - 1e-9) return "onshore";
  if (cos <= -0.5 + 1e-9) return "offshore";
  return "cross";
}

/**
 * Decomposição do vento em relação à praia.
 * Open-Meteo informa de onde o vento VEM. Vento que vem da direção para a qual a praia olha
 * é vento do mar (onshore). Positivo = em direção à praia; negativo = da terra para o mar.
 */
export function windComponents(d: Pick<DayWeather, "wind_mean" | "wind_dir" | "wind_dir_available">, shoreBearing?: number | null) {
  if (shoreBearing == null || !Number.isFinite(shoreBearing) || d.wind_dir_available === false || d.wind_dir == null || !Number.isFinite(d.wind_dir)) {
    return { relation: "unknown" as WindRelation, cos: 0, sin: 0, onshore: 0, cross: 0 };
  }
  const a = ((d.wind_dir - shoreBearing) * Math.PI) / 180;
  const cos = Math.cos(a), sin = Math.sin(a);
  const relation = windRelation(d.wind_mean, cos);
  return { relation, cos, sin, onshore: d.wind_mean * cos, cross: d.wind_mean * Math.abs(sin) };
}

export function windSubscore(d: Pick<DayWeather, "wind_mean" | "gust_max"> & Partial<Pick<DayWeather, "wind_dir" | "wind_dir_available">>, shoreBearing?: number | null): number {
  const c = windComponents({ wind_mean: d.wind_mean, wind_dir: d.wind_dir as number, wind_dir_available: d.wind_dir_available }, shoreBearing);
  // Vento do mar pesa até 25% mais; vento da terra, até 35% menos. Vento muito forte continua ruim.
  const factor = c.cos >= 0 ? 1 + 0.25 * c.cos : 1 + 0.35 * c.cos;
  return 0.6 * linear(d.wind_mean * factor, 10, 35) + 0.4 * linear(d.gust_max * factor, 20, 55);
}

export const MISSING_WAVE_COMPONENT = 50;
export function waveKnown(sea: SeaInput): sea is NonNullable<SeaInput> {
  return !!sea && sea.wave_available !== false && typeof sea.wave_max === "number" && Number.isFinite(sea.wave_max) && sea.wave_max >= 0;
}

/** Ondas: até 0,5 m = 100; 2 m ou mais = 0. Ondas longas (> 10 s) recebem até +15% de altura efetiva. */
export function waveSubscore(sea: SeaInput): number {
  if (!waveKnown(sea)) return MISSING_WAVE_COMPONENT;
  const period = Number.isFinite(sea.wave_period_max) ? sea.wave_period_max : 0;
  const long = Math.min(1, Math.max(0, (period - 10) / 5));
  return linear(sea.wave_max * (1 + 0.15 * long), 0.5, 2);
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

export interface ScoreBreakdown { total: number; water: number; waves: number; wind: number; rain: number; temp: number; sky: number }

// Nas lagoas o modelo marinho devolve ondas do oceano vizinho; usa-se o vento local como aproximação.
function waveComponent(ctx: ScoreContext, wind: number): number {
  if (ctx.marineDegraded) return MISSING_WAVE_COMPONENT;
  if (ctx.lagoon) return wind;
  return waveSubscore(ctx.sea);
}

/** Score inteiro 0–100. Arredondado para não desempatar com decimais fictícios da grade. */
export function comfortScore(day: DayWeather, eColi: number | null, history: (number | null)[], ctx: ScoreContext = {}): ScoreBreakdown {
  const water = waterSubscore(eColi, history);
  const wind = windSubscore(day, ctx.shoreBearing);
  const waves = waveComponent(ctx, wind);
  const rain = rainSubscore(day);
  const temp = tempSubscore(day);
  const sky = skySubscore(day);
  const parts = { water, waves, wind, rain, temp, sky };
  const total = Math.round((Object.keys(WEIGHTS) as (keyof typeof WEIGHTS)[]).reduce((sum, k) => sum + parts[k] * WEIGHTS[k], 0));
  const r = (n: number) => Math.round(n);
  return { total, water: r(water), waves: r(waves), wind: r(wind), rain: r(rain), temp: r(temp), sky: r(sky) };
}

export const GUST_WARNING_KMH = 40;

/** Snapshot antigo ou incompleto: sem os valores essenciais, o ponto não recebe nota. */
export function weatherComplete(d: DayWeather): boolean {
  return [d.temp_max, d.apparent_mean, d.wind_mean, d.gust_max, d.precip_sum, d.precip_prob_max, d.cloud_mean, d.uv_max]
    .every((v) => typeof v === "number" && Number.isFinite(v));
}
