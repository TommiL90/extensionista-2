import { describe, expect, it } from "vitest";
import { locales, messages } from "@/messages";
import { getRanking } from "@/server/data";
import { conditionsFor, rankingAdvantage } from "@/server/explain";
import { explorerData } from "@/server/explorer";
import { stormForecast } from "@/server/storm";
import { buildHomeData } from "@/server/view-models";
import type { Condition } from "@/lib/types";

const rank = getRanking();
const first = rank.top[0];
const day = first.day!;

describe("avisos separados da nota de conforto", () => {
  it.each([95, 96, 99])("sinaliza trovoadas WMO %i sem inventar uma hora", (weather_code) => {
    const forecast = { ...day, weather_code, storm_hours: undefined };
    for (const locale of locales) {
      const t = messages[locale].ranking;
      expect(stormForecast(forecast, locale)).toBe(t.storm + " · " + t.stormWindow);
    }
  });

  it("distingue pancadas de trovoadas e preserva horas não consecutivas", () => {
    expect(stormForecast({ ...day, weather_code: 82 }, "pt")).toBeNull();
    const storm = { ...day, weather_code: 95, storm_hours: ["09:00", "16:00"], precip_sum: 10.4, precip_prob_max: 99 };
    const view = conditionsFor({ ...first, day: storm }, day.date, "pt")!;
    expect(view.storm).toBe("Previsão de trovoadas · 09:00, 16:00");
    expect(view.rainy).toBe(true);
    const explanation = [view.why, view.rainDetail].join(" ");
    expect(explanation).toContain("10,4 mm");
    expect(explanation).toContain("99%");
    expect(view.tempLabel).toBe("Máxima do ar");
  });

  it("compara diferenças ponderadas, reconhece empates e não inventa um segundo lugar", () => {
    const score = { water: 100, rain: 80, waves: 90, wind: 90, temp: 70, sky: 80, total: 90 };
    const a = { ...first, score };
    const b = { ...rank.top[1], score: { ...score, total: 88, water: 90, sky: 50, rain: 95 } };
    expect(rankingAdvantage([a, b], "pt")).toContain("qualidade da água");
    expect(rankingAdvantage([a, { ...b, score: { ...b.score, total: 90 } }], "pt")).toBe(messages.pt.ranking.tie);
    expect(rankingAdvantage([a], "pt")).toBeNull();
  });
});

describe("cobertura da praia", () => {
  it("preserva o denominador com os impróprios e suspensos mesmo na lista de elegíveis", () => {
    const conditions: Condition[] = ["PROPRIA", "PROPRIA", "IMPROPRIA", "SUSPENSO"];
    const all = conditions.map((condition, i) => ({
      ...first,
      point: { ...first.point, point_id: i + 1 },
      sanitary: { ...first.sanitary, condition },
      score: condition === "PROPRIA" ? first.score : null,
    }));
    const sample = { ...rank, all, top: [all[0]] };
    const home = buildHomeData(sample, "pt");
    const explorer = explorerData(sample, messages.pt);
    expect(home.eligible).toHaveLength(2);
    for (const p of [...home.eligible, ...home.top5, ...explorer.points]) {
      expect(p.coverage).toBe("2/4 próprios");
    }
    expect(buildHomeData({ ...sample, all: [all[0]] }, "pt").top5[0].coverage).toBeNull();
  });
});
