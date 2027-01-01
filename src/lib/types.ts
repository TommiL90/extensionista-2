export type Condition = "PROPRIA" | "IMPROPRIA" | "SUSPENSO";
export type SportKey = "surf" | "kite" | "sup";
export type Zone = "norte" | "leste" | "sul" | "centro";

export interface Point {
  point_id: number;
  beach_id: string;
  beach_name: string;
  reference: string;
  municipality: "Florianópolis";
  zone: Zone;
  latitude: number;
  longitude: number;
  coord_source: "ima_map_payload" | "ima_map_manual" | "reference_geocoded";
  coord_precision_m: number | null;
  coord_reviewed_at: string;
  coord_notes: string;
}

export interface Sample { date: string; e_coli: number | null; e_coli_raw?: string | null; condition: string; rain: string | null }

export interface SanitaryEntry {
  point_id: number;
  condition: Condition;
  collection_date: string | null;
  e_coli: number | null;
  e_coli_raw?: string | null;
  history: Sample[];
}

export interface ImaSnapshot {
  report_number: string;
  report_date: string;
  source_url: string;
  fetched_at: string;
  hash: string;
  entries: SanitaryEntry[];
}

export interface DayWeather {
  date: string;
  temp_max: number;
  apparent_mean: number;
  wind_mean: number;
  wind_dir: number;
  wind_dir_available?: boolean;
  gust_max: number;
  precip_sum: number;
  precip_prob_max: number;
  cloud_mean: number;
  uv_max: number;
  weather_code: number;
  storm_hours?: string[];
}

export interface PointWeather { point_id: number; grid_latitude: number; grid_longitude: number; days: DayWeather[] }

export interface WeatherSnapshot { fetched_at: string; model_note: string; cell_selection: string; points: PointWeather[] }

export interface DayMarine {
  date: string;
  wave_max: number;
  /** false quando a API não trouxe altura de onda; ausente nos snapshots antigos. */
  wave_available?: boolean;
  wave_period_max: number;
  swell_max: number;
  swell_dir: number | null;
  sea_temp: number | null;
  tide_high: { time: string; height: number }[];
  tide_low: { time: string; height: number }[];
}
export interface PointMarine { point_id: number; grid_latitude: number; grid_longitude: number; days: DayMarine[] }
export interface MarineSnapshot { fetched_at: string; model_note: string; points: PointMarine[] }

export interface PipelineStatus {
  ima: { ok: boolean; last_attempt_at: string; last_success_at: string | null; error: string | null };
  weather: { ok: boolean; last_attempt_at: string; last_success_at: string | null; error: string | null };
  marine?: { ok: boolean; last_attempt_at: string; last_success_at: string | null; error: string | null };
}
