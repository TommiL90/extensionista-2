import { describe, expect, it } from "vitest";
import { validateWeather } from "@/server/forecast-validation";
import { conditionsFor } from "@/server/explain";
import { rankDay } from "@/server/ranking";
import { points } from "@/server/data";
import { messages, type Locale } from "@/messages";
import type { DayWeather, SanitaryEntry } from "@/lib/types";

const hourly = () => ({
  time: ["2026-12-28T08:00", "2026-12-28T09:00", "2026-12-28T17:00", "2026-12-29T10:00"],
  temperature_2m: [20, 25, null, 26] as (number | null)[],
  apparent_temperature: [20, 26, 27, 27] as (number | null)[],
  wind_speed_10m: [5, 0, null, 10] as (number | null)[],
  wind_direction_10m: [90, 90, null, 90] as (number | null)[],
  wind_gusts_10m: [10, null, 15, 20] as (number | null)[],
  precipitation: [0, 0, 0, 0] as (number | null)[],
  precipitation_probability: [0, 0, 0, 0] as (number | null)[],
  cloud_cover: [0, 10, 20, 30] as (number | null)[],
  uv_index: [0, 2, 1, 3] as (number | null)[],
});

const day: DayWeather = { date: "2026-12-28", temp_max: 28, apparent_mean: 27, wind_mean: 8, wind_dir: 90, gust_max: 18, precip_sum: 0, precip_prob_max: 0, cloud_mean: 0, uv_max: 8, weather_code: 0 };
const p = points[0];
const sanitary: SanitaryEntry = { point_id: p.point_id, condition: "PROPRIA", collection_date: "2026-12-27", e_coli: 10, history: [] };
const rank = (d: DayWeather) => rankDay([p], [sanitary], [{ point_id: p.point_id, grid_latitude: 0, grid_longitude: 0, days: [d] }], d.date);

describe("previsão incompleta", () => {
  it("aceita valores parciais e zero real", () => {
    expect(() => validateWeather(hourly())).not.toThrow();
  });

  it.each(["temperature_2m", "apparent_temperature", "wind_speed_10m", "wind_gusts_10m", "precipitation", "precipitation_probability", "cloud_cover", "uv_index"] as const)(
    "rejeita dia sem %s entre 9h e 17h",
    (key) => {
      const h = hourly();
      h[key] = [h[key][0], null, null, h[key][3]];
      expect(() => validateWeather(h)).toThrow(/sem dados/);
      const second = hourly();
      second[key][3] = null;
      expect(() => validateWeather(second)).toThrow(/2026-12-29/);
    },
  );

  it("não pontua snapshot com clima ausente", () => {
    expect(rank(day).top).toHaveLength(1);
    for (const key of ["temp_max", "apparent_mean", "wind_mean", "gust_max"] as const) {
      const d = { ...day, [key]: null } as unknown as DayWeather;
      const r = rank(d);
      expect(r.top).toHaveLength(0);
      expect(r.all[0].score).toBeNull();
    }
  });

  it.each(["pt", "es", "en", "ru"] as Locale[])("não mostra 0°C quando falta temperatura (%s)", (locale) => {
    const missing = { ...day, temp_max: null, wind_mean: null, gust_max: null } as unknown as DayWeather;
    const c = conditionsFor(rank(missing).all[0], day.date, locale)!;
    expect(c.temp).toBe(messages[locale].notAvailable);
    expect(c.wind).toBe(messages[locale].notAvailable);
    expect(c.gusts).toBe(messages[locale].notAvailable);
    expect(conditionsFor(rank({ ...day, temp_max: 0 }).all[0], day.date, locale)!.temp).toBe("0°C");
  });
});
