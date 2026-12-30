import { afterEach, describe, expect, it, vi } from "vitest";
import { marine, points, scoreContext, status } from "@/server/data";
import { comfortScore, MISSING_WAVE_COMPONENT, waveKnown } from "@/server/score";
import { isLagoon } from "@/server/shore";
import type { DayWeather } from "@/lib/types";

const lagoon = points.find(isLagoon)!;
const ocean = points.find((p) => !isLagoon(p))!;
const oceanIds = new Set(points.filter((p) => !isLagoon(p)).map((p) => p.point_id));
/** Dia com ondas no snapshot atual: o pipeline reescreve marine.json a cada refresh. */
const forecastDate = marine.points
  .filter((m) => oceanIds.has(m.point_id))
  .flatMap((m) => m.days)
  .find((d) => waveKnown(d))?.date;
if (!forecastDate) throw new Error("snapshot marinho sem dia com ondas conhecidas");

const day: DayWeather = { date: forecastDate, temp_max: 28, apparent_mean: 27, wind_mean: 8, wind_dir: 90, gust_max: 18, precip_sum: 0, precip_prob_max: 0, cloud_mean: 0, uv_max: 8, weather_code: 0 };
const initialOk = status.marine!.ok;
const fresh = () => {
  vi.useFakeTimers();
  vi.setSystemTime(new Date(new Date(marine.fetched_at).getTime() + 3600000));
};

afterEach(() => {
  status.marine!.ok = initialOk;
  vi.useRealTimers();
});

describe("lagoas sem previsão marinha", () => {
  it("usa o vento local quando a previsão marinha é válida", () => {
    fresh();
    const ctx = scoreContext(lagoon, day.date);
    expect(ctx.marineDegraded).toBe(false);
    const s = comfortScore(day, 10, [10], ctx);
    expect(s.waves).toBe(s.wind);
    expect(s.waves).not.toBe(MISSING_WAVE_COMPONENT);
  });

  it("dá a mesma nota neutra a lagoas e praias quando a previsão falha", () => {
    fresh();
    status.marine!.ok = false;
    for (const p of [lagoon, ocean]) {
      const ctx = scoreContext(p, day.date);
      expect(ctx.marineDegraded).toBe(true);
      expect(comfortScore(day, 10, [10], ctx).waves).toBe(MISSING_WAVE_COMPONENT);
    }
  });

  it("dá nota neutra às lagoas com previsão antiga ou dia sem ondas", () => {
    fresh();
    expect(comfortScore(day, 10, [10], scoreContext(lagoon, "2030-01-01")).waves).toBe(MISSING_WAVE_COMPONENT);
    vi.setSystemTime(new Date(new Date(marine.fetched_at).getTime() + 21 * 3600000));
    expect(comfortScore(day, 10, [10], scoreContext(lagoon, day.date)).waves).toBe(MISSING_WAVE_COMPONENT);
  });
});
