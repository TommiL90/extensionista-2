import type { Condition } from "./types";

export interface Coords { lat: number; lng: number }

/** Distância em linha reta (haversine), em km. */
export function distanceKm(a: Coords, b: Coords): number {
  const rad = (d: number) => (d * Math.PI) / 180;
  const dLat = rad(b.lat - a.lat);
  const dLng = rad(b.lng - a.lng);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 6371 * 2 * Math.atan2(Math.sqrt(h), Math.sqrt(Math.max(0, 1 - h)));
}

export function sortByDistance<T extends Coords & { id: number }>(points: readonly T[], origin: Coords): (T & { distanceKm: number })[] {
  return points
    .map((p) => ({ ...p, distanceKm: distanceKm(origin, p) }))
    .sort((a, b) => a.distanceKm - b.distanceKm || a.id - b.id);
}

/** Só pontos próprios; no máximo um ponto por praia. */
export function nearestSuitable<T extends Coords & { id: number; beachId: string; condition: Condition }>(
  points: readonly T[],
  origin: Coords,
  limit = 5,
): (T & { distanceKm: number })[] {
  const seen = new Set<string>();
  const result: (T & { distanceKm: number })[] = [];
  for (const p of sortByDistance(points.filter((x) => x.condition === "PROPRIA"), origin)) {
    if (seen.has(p.beachId)) continue;
    seen.add(p.beachId);
    result.push(p);
    if (result.length >= limit) break;
  }
  return result;
}

export function formatDistance(km: number, locale: string): string {
  const lang = locale === "pt" ? "pt-BR" : locale;
  if (km < 1) {
    const meters = Math.max(10, Math.round((km * 1000) / 10) * 10);
    if (meters < 1000) return new Intl.NumberFormat(lang, { style: "unit", unit: "meter", maximumFractionDigits: 0 }).format(meters);
  }
  return new Intl.NumberFormat(lang, { style: "unit", unit: "kilometer", maximumFractionDigits: 1 }).format(km);
}
