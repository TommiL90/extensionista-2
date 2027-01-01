import "server-only";
import type { ConditionsView, WindFlow } from "@/lib/conditions";
import type { DayWeather, Point } from "@/lib/types";
import { fmt, htmlLang, messages, type Locale } from "@/messages";
import { stormForecast } from "./storm";
import { scoreContext, weather } from "./data";
import type { RankedPoint } from "./ranking";
import { isWeatherValue, weatherText } from "@/lib/weather-values";
import { GUST_WARNING_KMH, WEIGHTS, weatherComplete, waveKnown, windComponents, type ScoreContext } from "./score";

/** Mostra a maior diferença ponderada entre os dois primeiros. A nota oficial permanece inteira. */
export function rankingAdvantage(top: RankedPoint[], locale: Locale) {
  const [leader, next] = top;
  const a = leader?.score, b = next?.score;
  if (!a || !b) return null;
  const t = messages[locale].ranking;
  if (a.total === b.total) return t.tie;
  const differences = {
    water: WEIGHTS.water * (a.water - b.water),
    wind: WEIGHTS.waves * (a.waves - b.waves) + WEIGHTS.wind * (a.wind - b.wind),
    rain: WEIGHTS.rain * (a.rain - b.rain),
    temp: WEIGHTS.temp * (a.temp - b.temp),
    sky: WEIGHTS.sky * (a.sky - b.sky),
  };
  const keys = Object.keys(differences) as (keyof typeof differences)[];
  const key = keys.reduce((best, k) => differences[k] > differences[best] ? k : best);
  if (differences[key] <= 0) return null;
  return fmt(t.compare, { beach: next.point.beach_name, factor: t.factors[key] });
}

const rainyForecast = (d: DayWeather) => d.precip_sum >= 2 || d.precip_prob_max >= 70;
const sector = (deg: number) => Math.floor(((((deg % 360) + 360) % 360) + 22.5) / 45) % 8;
const knownDir = (d: DayWeather) => d.wind_dir_available !== false && Number.isFinite(d.wind_dir);

/** Frase curta por regras, sem IA. Prioriza o que mais importa para uma família. */
export function whyToday(condition: string, d: DayWeather, ctx: ScoreContext, locale: Locale): string {
  const t = messages[locale].tourist;
  if (condition === "IMPROPRIA") return t.unsuitable;
  if (condition !== "PROPRIA") return t.suspended;
  if (!weatherComplete(d)) return t.generic;
  const sea = !ctx.lagoon && waveKnown(ctx.sea) ? ctx.sea : null;
  const w = sea ? new Intl.NumberFormat(htmlLang[locale], { maximumFractionDigits: 1 }).format(sea.wave_max) : "";
  const rel = windComponents(d, ctx.shoreBearing).relation;
  if (sea && sea.wave_max > 1.2) return fmt(t.bigWaves, { w });
  if (d.gust_max >= GUST_WARNING_KMH || d.wind_mean >= 30) return t.strongWind;
  if (rainyForecast(d)) return t.rain;
  if (sea && sea.wave_max > 0.7) return fmt(t.midWaves, { w });
  if (rel === "onshore") return t.onshoreWhy;
  if (d.apparent_mean < 20) return t.cold;
  if (ctx.lagoon) return rel === "calm" || rel === "offshore" ? t.lagoonWhy : t.generic;
  if (!sea) return t.noWaves;
  if (sea.wave_max > 0.5) return fmt(t.smallishWaves, { w });
  if (rel === "offshore") return t.offshoreWhy;
  if (rel === "calm") return t.calmWhy;
  if (rel === "cross") return t.crossWhy;
  return t.generic;
}

function directionText(from: number, locale: Locale) {
  const t = messages[locale].tourist;
  const i = sector(from);
  return {
    direction: fmt(t.blows, { from: t.from[i], to: t.to[(i + 4) % 8] }),
    compass: fmt(t.compass, { c: t.codes[i] }),
    arrow: Math.round((from + 180) % 360),
  };
}

function waveText(ctx: ScoreContext, locale: Locale): string {
  const t = messages[locale].tourist;
  if (ctx.lagoon) return t.lagoonShort;
  if (!waveKnown(ctx.sea)) return t.noWaveShort;
  const w = new Intl.NumberFormat(htmlLang[locale], { maximumFractionDigits: 1 }).format(ctx.sea.wave_max);
  return fmt(t.waveHeight, { w });
}

export function conditionsFor(r: RankedPoint, date: string, locale: Locale): ConditionsView | null {
  const d = r.day;
  if (!d) return null;
  const t = messages[locale].tourist;
  const ctx = scoreContext(r.point, date);
  const rel = windComponents(d, ctx.shoreBearing).relation;
  const dir = knownDir(d) ? directionText(d.wind_dir, locale) : null;
  const ranking = messages[locale].ranking;
  const rainy = rainyForecast(d);
  const why = whyToday(r.sanitary.condition, d, ctx, locale);
  const mm = new Intl.NumberFormat(htmlLang[locale], { maximumFractionDigits: 1 });
  const rainDetail = rainy && weatherComplete(d)
    ? ranking.rainData + " · " + mm.format(d.precip_sum) + " mm · " + ranking.rainMax + " " + d.precip_prob_max + "%"
    : null;
  const rainIsMain = why === t.rain && !!rainDetail;
  return {
    why: rainIsMain ? rainDetail : why,
    storm: stormForecast(d, locale),
    alerts: ranking.alerts,
    rainy,
    rainDetail: rainIsMain ? null : rainDetail,
    wind: weatherText(d.wind_mean, " " + t.kmh, messages[locale].notAvailable),
    waves: waveText(ctx, locale),
    temp: weatherText(d.temp_max, "°C", messages[locale].notAvailable),
    windLabel: t.wind,
    waveLabel: t.waves,
    tempLabel: ranking.maxAir,
    relation: t[rel],
    direction: dir?.direction ?? null,
    compass: dir?.compass ?? null,
    gusts: isWeatherValue(d.gust_max) ? fmt(t.gusts, { g: Math.round(d.gust_max) }) : messages[locale].notAvailable,
    arrow: dir?.arrow ?? null,
  };
}

export function windFlow(points: Point[], date: string): WindFlow[] {
  const byId = new Map(weather.points.map((w) => [w.point_id, w]));
  return points.flatMap((p) => {
    const d = byId.get(p.point_id)?.days.find((x) => x.date === date);
    if (!d || !knownDir(d) || !isWeatherValue(d.wind_mean)) return [];
    return [{ lat: p.latitude, lng: p.longitude, to: Math.round((d.wind_dir + 180) % 360), speed: Math.round(d.wind_mean) }];
  });
}

/** Vento predominante da ilha para o resumo da página inicial. */
export function islandWind(date: string, locale: Locale) {
  const t = messages[locale].tourist;
  const days = weather.points.flatMap((w) => w.days.filter((d) => d.date === date && isWeatherValue(d.wind_mean)));
  if (!days.length) return null;
  let x = 0, y = 0, speed = 0, n = 0;
  for (const d of days) {
    speed += d.wind_mean;
    if (!knownDir(d)) continue;
    const a = (d.wind_dir * Math.PI) / 180;
    const w = Math.max(d.wind_mean, 0.1);
    x += Math.sin(a) * w;
    y += Math.cos(a) * w;
    n += w;
  }
  const avg = Math.round(speed / days.length);
  const consistent = n > 0 && Math.hypot(x, y) / n >= 0.4;
  const from = ((Math.atan2(x, y) * 180) / Math.PI + 360) % 360;
  const dir = consistent ? directionText(from, locale) : null;
  return {
    direction: dir?.direction ?? t.variable,
    compass: dir?.compass ?? null,
    arrow: dir?.arrow ?? null,
    speed: avg + " " + t.kmh,
  };
}
