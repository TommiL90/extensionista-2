import "server-only";
import { roundedWeather } from "@/lib/weather-values";
import type { ExplorerLabels, ExplorerPoint } from "@/components/beach-explorer";
import type { RankingResult } from "./ranking";
import { htmlLang, type Locale, type Messages } from "@/messages";
import { formatDate } from "./data";
import { classifySports } from "./marine";
import { conditionsFor } from "./explain";
import { marineForPointDay } from "./view-models";

export function explorerData(rank: RankingResult, m: Messages, locale: Locale = "pt"): { points: ExplorerPoint[]; labels: ExplorerLabels } {
  const topIds = rank.top.map((t) => t.point.point_id);
  const order = { PROPRIA: 0, IMPROPRIA: 1, SUSPENSO: 2 };
  const lang = htmlLang[locale];
  const points: ExplorerPoint[] = [...rank.all]
    .sort((a, b) => order[a.sanitary.condition] - order[b.sanitary.condition] || (b.score?.total ?? 0) - (a.score?.total ?? 0) || a.point.point_id - b.point.point_id)
    .map((r) => {
      const sea = marineForPointDay(r.point.point_id, rank.date);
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
        rank: topIds.includes(r.point.point_id) ? topIds.indexOf(r.point.point_id) + 1 : null,
        gustWarning: r.gustWarning,
        tempMax: r.day ? roundedWeather(r.day.temp_max) : null,
        windMean: r.day ? roundedWeather(r.day.wind_mean) : null,
        gustMax: r.day ? roundedWeather(r.day.gust_max) : null,
        precipProb: r.day ? r.day.precip_prob_max : null,
        waveMax: sea ? sea.wave_max : null,
        sports,
        conditions: conditionsFor(r, rank.date, locale),
      };
    });

  const labels: ExplorerLabels = {
    list: m.viewList,
    map: m.viewMap,
    all: m.allZones,
    zones: m.zones,
    status: m.status,
    statusShort: m.statusShort,
    point: m.point,
    score: m.score,
    collection: m.collection,
    details: m.seeDetails,
    waze: m.openWaze,
    gmaps: m.openGmaps,
    directions: m.directions,
    searchPlaceholder: m.searchPlaceholder,
    searchClear: m.searchClear,
    onlySuitable: m.onlySuitable,
    onlyUnsuitable: m.onlyUnsuitable,
    clearFilters: m.clearFilters,
    noResults: m.noResults,
    sortLabel: m.sortLabel,
    sortScore: m.sortScore,
    sortName: m.sortName,
    sortWind: m.sortWind,
    suitableRatio: m.suitableRatio,
    beachesPointsCount: m.beachesPointsCount,
    bestStretch: m.bestStretch,
    showAllPoints: m.showAllPoints,
    hidePoints: m.hidePoints,
    sports: m.sports,
    wind: m.wind,
    waves: m.waves,
    mapPinAria: m.mapPinAria,
    ux: m.ux,
    plurals: m.plurals,
    locationNote: m.locationNote,
    notAvailable: m.notAvailable,
    tourist: m.tourist,
  };
  return { points, labels };
}
