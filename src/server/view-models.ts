import "server-only";
import { roundedWeather } from "@/lib/weather-values";
import type { ConditionsView } from "@/lib/conditions";
import { conditionsFor } from "./explain";
import type { Condition, Zone } from "@/lib/types";
import { htmlLang, type Locale } from "@/messages";
import { formatDate, usableMarine } from "./data";
import { classifySports, type SportKey } from "./marine";
import { compareRanked, type RankedPoint, type RankingResult } from "./ranking";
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

function toHomePointItem(r: RankedPoint, date: string, rank: number | null, lang: string, locale: Locale): HomePointItem {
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
    score: r.score?.total ?? null,
    rank,
    gustWarning: r.gustWarning,
    tempMax: r.day ? roundedWeather(r.day.temp_max) : null,
    apparentMean: r.day ? roundedWeather(r.day.apparent_mean) : null,
    windMean: r.day ? roundedWeather(r.day.wind_mean) : null,
    gustMax: r.day ? roundedWeather(r.day.gust_max) : null,
    precipSum: r.day ? r.day.precip_sum : null,
    precipProb: r.day ? r.day.precip_prob_max : null,
    waveMax: sea ? sea.wave_max : null,
    wavePeriod: sea ? sea.wave_period_max : null,
    seaTemp: sea?.sea_temp ?? null,
    sports,
    conditions: conditionsFor(r, date, locale),
  };
}

export function buildHomeData(rank: RankingResult, locale: Locale): HomeData {
  const lang = htmlLang[locale];
  const topRankMap = new Map(rank.top.map((t, idx) => [t.point.point_id, idx + 1]));
  const top5 = rank.top.map((t, idx) => toHomePointItem(t, rank.date, idx + 1, lang, locale));
  const eligible = rank.all
    .filter((r) => r.sanitary.condition === "PROPRIA" && r.score != null)
    .sort(compareRanked)
    .map((r) => toHomePointItem(r, rank.date, topRankMap.get(r.point.point_id) ?? null, lang, locale));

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
