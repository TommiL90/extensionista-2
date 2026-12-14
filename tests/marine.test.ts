import { describe, expect, it } from "vitest";
import { classifySports, tideExtremes } from "../src/server/marine";

describe("classifySports", () => {
  it("surf com onda e período suficientes", () => {
    expect(classifySports({ wave_max: 1.0, wave_period_max: 9 }, 10)).toContain("surf");
  });
  it("sem surf com período curto", () => {
    expect(classifySports({ wave_max: 1.0, wave_period_max: 5 }, 10)).not.toContain("surf");
  });
  it("kite na faixa de vento de velejo", () => {
    expect(classifySports({ wave_max: 0.8, wave_period_max: 6 }, 30)).toContain("kite");
    expect(classifySports({ wave_max: 0.8, wave_period_max: 6 }, 15)).not.toContain("kite");
  });
  it("SUP em mar calmo", () => {
    expect(classifySports({ wave_max: 0.3, wave_period_max: 6 }, 12)).toContain("sup");
  });
});

describe("tideExtremes", () => {
  it("acha preamar e baixamar", () => {
    const times = ["2026-12-13T00:00", "2026-12-13T01:00", "2026-12-13T02:00", "2026-12-13T03:00", "2026-12-13T04:00"];
    const { high, low } = tideExtremes(times, [0.1, 0.3, 0.5, 0.2, 0.0]);
    expect(high).toEqual([{ time: "02:00", height: 0.5 }]);
    expect(low).toEqual([]);
  });
});
