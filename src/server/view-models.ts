import "server-only";
import type { ConditionsView } from "@/lib/conditions";
import { conditionsFor } from "./explain";
import type { Condition, SportKey, Zone } from "@/lib/types";
import { htmlLang, messages, type Locale } from "@/messages";
import { formatDate, usableMarine } from "./data";
import { classifySports } from "./marine";
import { compareRanked, type RankedPoint, type RankingResult } from "./ranking";
import { plural } from "@/lib/format";
import { distanceKm } from "@/lib/geo";

export interface HomePointItem {
  id: number;
  beachId: string;
  beach: string;
  reference: string;
  zone: Zone;
  lat: number;
  lng: number;
  condition: Condition;
  collection: string | null;
  collectionLabel: string | null;
  score: number | null;
  coverage: string | null;
  gustWarning: boolean;
  sports: SportKey[];
  conditions: ConditionsView | null;
}

export interface ZoneSummary {
  zone: Zone;
  total: number;
  propria: number;
  impropria: number;
  suspenso: number;
}

export interface HomeData {
  top5: HomePointItem[];
  eligible: HomePointItem[];
  zones: ZoneSummary[];
  counts: { total: number; propria: number; impropria: number; suspenso: number };
}

export interface CleanAlternative {
  kind: "same_beach" | "nearest";
  distanceKm: number;
  cleanCountOnBeach: number;
  pointId: number;
  beach: string;
  reference: string;
  zone: Zone;
  score: number | null;
}

export function marineForPointDay(pointId: number, date: string) {
  return usableMarine(pointId, date);
}

/** A cobertura é sempre da praia inteira, mesmo ao filtrar por trecho, esporte ou condição. */
export function beachCoverage(rank: RankingResult, locale: Locale) {
  const counts = new Map<string, { clean: number; total: number }>();
  for (const { point, sanitary } of rank.all) {
    const count = counts.get(point.beach_id) ?? { clean: 0, total: 0 };
    count.total++;
    if (sanitary.condition === "PROPRIA") count.clean++;
    counts.set(point.beach_id, count);
  }
  return (id: string) => {
    const count = counts.get(id);
    if (!count || count.total < 2) return null;
    return plural(messages[locale].plurals.ratio, count.clean, locale, { p: count.clean, n: count.total });
  };
}

function toHomePointItem(r: RankedPoint, date: string, lang: string, locale: Locale, coverage: string | null): HomePointItem {
  const sea = marineForPointDay(r.point.point_id, date);
  const sports = sea && r.day ? classifySports(sea, r.day.wind_mean) : [];
  return {
    id: r.point.point_id,
    coverage,
    beachId: r.point.beach_id,
    beach: r.point.beach_name,
    reference: r.point.reference,
    zone: r.point.zone,
    lat: r.point.latitude,
    lng: r.point.longitude,
    condition: r.sanitary.condition,
    collection: r.sanitary.collection_date,
    collectionLabel: r.sanitary.collection_date ? formatDate(r.sanitary.collection_date, lang) : null,
    score: r.score?.total ?? null,
    gustWarning: r.gustWarning,
    sports,
    conditions: conditionsFor(r, date, locale),
  };
}

export function buildHomeData(rank: RankingResult, locale: Locale): HomeData {
  const lang = htmlLang[locale];
  const coverage = beachCoverage(rank, locale);
  const toItem = (r: RankedPoint) => toHomePointItem(r, rank.date, lang, locale, coverage(r.point.beach_id));
  const top5 = rank.top.map(toItem);
  const eligible = rank.all
    .filter((r) => r.sanitary.condition === "PROPRIA" && r.score != null)
    .sort(compareRanked)
    .map(toItem);

  const zoneOrder: Zone[] = ["norte", "leste", "sul", "centro"];
  const zones: ZoneSummary[] = zoneOrder.map((zone) => {
    const items = rank.all.filter((r) => r.point.zone === zone);
    return {
      zone,
      total: items.length,
      propria: items.filter((r) => r.sanitary.condition === "PROPRIA").length,
      impropria: items.filter((r) => r.sanitary.condition === "IMPROPRIA").length,
      suspenso: items.filter((r) => r.sanitary.condition === "SUSPENSO").length,
    };
  });

  const counts = {
    total: rank.all.length,
    propria: rank.all.filter((r) => r.sanitary.condition === "PROPRIA").length,
    impropria: rank.all.filter((r) => r.sanitary.condition === "IMPROPRIA").length,
    suspenso: rank.all.filter((r) => r.sanitary.condition === "SUSPENSO").length,
  };

  return { top5, eligible, zones, counts };
}

export function findCleanAlternative(rank: RankingResult, current: RankedPoint): CleanAlternative | null {
  if (current.sanitary.condition === "PROPRIA") return null;
  const origin = { lat: current.point.latitude, lng: current.point.longitude };
  const candidates = rank.all
    .filter((r) => r.point.point_id !== current.point.point_id && r.sanitary.condition === "PROPRIA")
    .map((r) => ({ r, distanceKm: distanceKm(origin, { lat: r.point.latitude, lng: r.point.longitude }) }))
    .sort((a, b) => a.distanceKm - b.distanceKm || compareRanked(a.r, b.r));
  if (!candidates.length) return null;
  const best = candidates[0];
  const same = best.r.point.beach_id === current.point.beach_id;
  return {
    kind: same ? "same_beach" : "nearest",
    distanceKm: best.distanceKm,
    cleanCountOnBeach: candidates.filter((c) => c.r.point.beach_id === current.point.beach_id).length,
    pointId: best.r.point.point_id,
    beach: best.r.point.beach_name,
    reference: best.r.point.reference,
    zone: best.r.point.zone,
    score: best.r.score?.total ?? null,
  };
}

/** Normaliza strings do histórico do IMA ("PRÓPRIO", "IMPRÓPRIO", etc.) para o tipo Condition. */
export function normalizeImaCondition(raw: string): Condition {
  const s = raw.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toUpperCase();
  if (s.includes("IMPROPR")) return "IMPROPRIA";
  if (s.includes("PROPR")) return "PROPRIA";
  return "SUSPENSO";
}
