import "server-only";
import type { ExplorerLabels, ExplorerPoint } from "@/components/beach-explorer";
import type { RankingResult } from "./ranking";
import { htmlLang, type Locale, type Messages } from "@/messages";
import { formatDate } from "./data";

export function explorerData(rank: RankingResult, m: Messages, locale: Locale = "pt"): { points: ExplorerPoint[]; labels: ExplorerLabels } {
  const topIds = rank.top.map((t) => t.point.point_id);
  const order = { PROPRIA: 0, IMPROPRIA: 1, SUSPENSO: 2 };
  const points = [...rank.all]
    .sort((a, b) => order[a.sanitary.condition] - order[b.sanitary.condition] || (b.score?.total ?? 0) - (a.score?.total ?? 0) || a.point.point_id - b.point.point_id)
    .map((r) => ({ id: r.point.point_id, beach: r.point.beach_name, reference: r.point.reference, zone: r.point.zone, lat: r.point.latitude, lng: r.point.longitude, condition: r.sanitary.condition, collection: r.sanitary.collection_date, collectionLabel: r.sanitary.collection_date ? formatDate(r.sanitary.collection_date, htmlLang[locale]) : null, score: r.score?.total ?? null, rank: topIds.includes(r.point.point_id) ? topIds.indexOf(r.point.point_id) + 1 : null }));
  const labels: ExplorerLabels = { list: m.viewList, map: m.viewMap, all: m.allZones, zones: m.zones, status: m.status, point: m.point, score: m.score, collection: m.collection, details: m.seeDetails, waze: m.openWaze, gmaps: m.openGmaps, directions: m.directions };
  return { points, labels };
}
