import "server-only";
import type { DayWeather } from "@/lib/types";
import { messages, type Locale } from "@/messages";

export function isStorm(code: number | null) {
  return code === 95 || code === 96 || code === 99;
}

/** Só horários efetivamente previstos. Snapshots antigos têm apenas o código máximo de 9h a 17h. */
export function stormForecast(day: DayWeather, locale: Locale): string | null {
  if (!isStorm(day.weather_code)) return null;
  const t = messages[locale].ranking;
  const times = day.storm_hours?.join(", ") || t.stormWindow;
  return t.storm + " · " + times;
}
