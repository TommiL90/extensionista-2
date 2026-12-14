import type { DayMarine } from "@/lib/types";

/**
 * Mar e esportes — regras determinísticas e documentadas (sem IA).
 * Fonte: Open-Meteo Marine (ondas, swell, temperatura do mar e nível do mar com maré).
 * A maré é modelo de ~8 km, referência de horário/altura, não tábua oficial da Marinha.
 *
 * Surf: onda entre 0,5 e 2,0 m com período >= 7 s (energia) tende a formar parede;
 * acima de 2 m ou período curto vira mar mexido para a maioria.
 * Kitesurf/windsurf: vento sustentado entre 22 e 46 km/h (~12–25 nós) é a faixa
 * usual de velejo; acima disso é só para experientes.
 * SUP/caiaque: onda <= 0,5 m e vento <= 20 km/h é mar calmo para remar.
 */
export type SportKey = "surf" | "kite" | "sup";

export function classifySports(day: Pick<DayMarine, "wave_max" | "wave_period_max">, windMeanKmh: number): SportKey[] {
  const sports: SportKey[] = [];
  if (day.wave_max >= 0.5 && day.wave_max <= 2.0 && day.wave_period_max >= 7) sports.push("surf");
  if (windMeanKmh >= 22 && windMeanKmh <= 46) sports.push("kite");
  if (day.wave_max <= 0.5 && windMeanKmh <= 20) sports.push("sup");
  return sports;
}

export interface TideExtreme { time: string; height: number }

/** Extremos locais (preamar/baixamar) da série horária de nível do mar de um dia. */
export function tideExtremes(times: string[], heights: (number | null)[]): { high: TideExtreme[]; low: TideExtreme[] } {
  const high: TideExtreme[] = [];
  const low: TideExtreme[] = [];
  for (let i = 1; i < heights.length - 1; i++) {
    const [a, b, c] = [heights[i - 1], heights[i], heights[i + 1]];
    if (a == null || b == null || c == null) continue;
    const entry = { time: times[i].slice(11, 16), height: Math.round(b * 100) / 100 };
    if (b >= a && b > c) high.push(entry);
    else if (b <= a && b < c) low.push(entry);
  }
  return { high, low };
}
