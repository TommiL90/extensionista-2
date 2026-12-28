export function isWeatherValue(v: number | null | undefined): v is number {
  return typeof v === "number" && Number.isFinite(v);
}

export function roundedWeather(v: number | null | undefined): number | null {
  return isWeatherValue(v) ? Math.round(v) : null;
}

export function weatherText(v: number | null | undefined, suffix: string, missing: string): string {
  return isWeatherValue(v) ? Math.round(v) + suffix : missing;
}
