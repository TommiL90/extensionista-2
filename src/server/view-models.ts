import "server-only";
import type { Condition, Zone } from "@/lib/types";
import { htmlLang, type Locale } from "@/messages";
import { formatDate, marine } from "./data";
import { classifySports, type SportKey } from "./marine";
import { compareRanked, type RankedPoint, type RankingResult } from "./ranking";
import type { ScoreBreakdown } from "./score";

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
  eColiRaw: string | number | null;
  score: number | null;
  breakdown: ScoreBreakdown | null;
  rank: number | null;
  gustWarning: boolean;
  tempMax: number | null;
  apparentMean: number | null;
  windMean: number | null;
  gustMax: number | null;
  precipSum: number | null;
  precipProb: number | null;
  waveMax: number | null;
  wavePeriod: number | null;
  seaTemp: number | null;
  sports: SportKey[];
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
  kind: "same_beach" | "same_zone";
  cleanCountOnBeach: number;
  pointId: number;
  beach: string;
  reference: string;
  zone: Zone;
  score: number | null;
}

const marineByPoint = new Map(marine.points.map((m) => [m.point_id, m]));

export function marineForPointDay(pointId: number, date: string) {
  return marineByPoint.get(pointId)?.days.find((d) => d.date === date) ?? null;
}

function toHomePointItem(r: RankedPoint, date: string, rank: number | null, lang: string): HomePointItem {
  const sea = marineForPointDay(r.point.point_id, date);
  const sports = sea && r.day ? classifySports(sea, r.day.wind_mean) : [];
  return {
    id: r.point.point_id,
    beachId: r.point.beach_id,
    beach: r.point.beach_name,
    reference: r.point.reference,
    zone: r.point.zone,
    lat: r.point.latitude,
    lng: r.point.longitude,
    condition: r.sanitary.condition,
    collection: r.sanitary.collection_date,
    collectionLabel: r.sanitary.collection_date ? formatDate(r.sanitary.collection_date, lang) : null,
    eColiRaw: r.sanitary.e_coli_raw ?? r.sanitary.e_coli ?? null,
    score: r.score?.total ?? null,
    breakdown: r.score,
    rank,
    gustWarning: r.gustWarning,
    tempMax: r.day ? Math.round(r.day.temp_max) : null,
    apparentMean: r.day ? Math.round(r.day.apparent_mean) : null,
    windMean: r.day ? Math.round(r.day.wind_mean) : null,
    gustMax: r.day ? Math.round(r.day.gust_max) : null,
    precipSum: r.day ? r.day.precip_sum : null,
    precipProb: r.day ? r.day.precip_prob_max : null,
    waveMax: sea ? sea.wave_max : null,
    wavePeriod: sea ? sea.wave_period_max : null,
    seaTemp: sea?.sea_temp ?? null,
    sports,
  };
}

export function buildHomeData(rank: RankingResult, locale: Locale): HomeData {
  const lang = htmlLang[locale];
  const topRankMap = new Map(rank.top.map((t, idx) => [t.point.point_id, idx + 1]));
  const top5 = rank.top.map((t, idx) => toHomePointItem(t, rank.date, idx + 1, lang));
  const eligible = rank.all
    .filter((r) => r.sanitary.condition === "PROPRIA" && r.score != null)
    .sort(compareRanked)
    .map((r) => toHomePointItem(r, rank.date, topRankMap.get(r.point.point_id) ?? null, lang));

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
  const sameBeachClean = rank.all
    .filter((r) => r.point.beach_id === current.point.beach_id && r.point.point_id !== current.point.point_id && r.sanitary.condition === "PROPRIA")
    .sort(compareRanked);

  if (sameBeachClean.length > 0) {
    const best = sameBeachClean[0];
    return {
      kind: "same_beach",
      cleanCountOnBeach: sameBeachClean.length,
      pointId: best.point.point_id,
      beach: best.point.beach_name,
      reference: best.point.reference,
      zone: best.point.zone,
      score: best.score?.total ?? null,
    };
  }

  const sameZoneClean = rank.all
    .filter((r) => r.point.zone === current.point.zone && r.sanitary.condition === "PROPRIA")
    .sort(compareRanked);

  if (sameZoneClean.length > 0) {
    const best = sameZoneClean[0];
    return {
      kind: "same_zone",
      cleanCountOnBeach: 0,
      pointId: best.point.point_id,
      beach: best.point.beach_name,
      reference: best.point.reference,
      zone: best.point.zone,
      score: best.score?.total ?? null,
    };
  }

  return null;
}

/** Normaliza strings do histórico do IMA ("PRÓPRIO", "IMPRÓPRIO", etc.) para o tipo Condition. */
export function normalizeImaCondition(raw: string): Condition {
  const s = raw.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toUpperCase();
  if (s.includes("IMPROPR")) return "IMPROPRIA";
  if (s.includes("PROPR")) return "PROPRIA";
  return "SUSPENSO";
}
