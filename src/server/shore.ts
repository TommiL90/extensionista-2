import "server-only";
import orientations from "./shore-orientations.json";
import { distanceKm } from "@/lib/geo";
import type { Point } from "@/lib/types";

type Entry = { beach_id: string; bearing: number; latitude: number; longitude: number };
const entries = orientations.points as Record<string, Entry>;

export const isLagoon = (p: Pick<Point, "beach_id">) => p.beach_id === "lagoa-da-conceicao" || p.beach_id === "lagoa-do-peri";

/** Orientação aproximada. Se o IMA mudar o ponto de lugar (> 300 m) ou de praia, não usa o valor antigo. */
export function shoreBearing(p: Point): number | null {
  const e = entries[String(p.point_id)];
  if (!e || e.beach_id !== p.beach_id) return null;
  if (distanceKm({ lat: p.latitude, lng: p.longitude }, { lat: e.latitude, lng: e.longitude }) > 0.3) return null;
  return e.bearing;
}
