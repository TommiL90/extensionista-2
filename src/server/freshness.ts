import "server-only";
import type { PipelineStatus } from "@/lib/types";

export const IMA_MAX_AGE_DAYS = 10; // relatório semanal na temporada (out–mar)
export const WEATHER_MAX_AGE_HOURS = 20; // atualização 2×/dia (07:00 e 12:00); maior intervalo normal = 12:00 → 07:00 (19 h)

export interface Freshness { imaStale: boolean; weatherStale: boolean }

export function computeFreshness(status: PipelineStatus, reportDate: string, weatherFetchedAt: string, now: Date): Freshness {
  const ageDays = (now.getTime() - new Date(reportDate + "T12:00:00-03:00").getTime()) / 86400000;
  const ageHours = (now.getTime() - new Date(weatherFetchedAt).getTime()) / 3600000;
  return {
    imaStale: !status.ima.ok || ageDays > IMA_MAX_AGE_DAYS,
    weatherStale: !status.weather.ok || ageHours > WEATHER_MAX_AGE_HOURS,
  };
}

/** Data de hoje (yyyy-mm-dd) no fuso de Florianópolis. */
export function marineIsStale(status: PipelineStatus, fetchedAt: string, now = new Date()): boolean {
  const age = (now.getTime() - new Date(fetchedAt).getTime()) / 3600000;
  return !status.marine?.ok || !Number.isFinite(age) || age > WEATHER_MAX_AGE_HOURS;
}

export function todayInFloripa(now = new Date()): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "America/Sao_Paulo" }).format(now);
}
