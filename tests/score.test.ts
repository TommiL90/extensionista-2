import { describe, expect, it } from "vitest";
import { comfortScore, waterSubscore, WEIGHTS } from "@/server/score";
import { buildTop5, rankDay } from "@/server/ranking";
import type { DayWeather, Point, PointWeather, SanitaryEntry } from "@/lib/types";

const day = (o: Partial<DayWeather> = {}): DayWeather => ({ date: "2026-12-14", temp_max: 28, apparent_mean: 27, wind_mean: 8, wind_dir: 90, gust_max: 18, precip_sum: 0, precip_prob_max: 0, cloud_mean: 0, uv_max: 8, weather_code: 0, ...o });
const pt = (id: number, beach: string, zone: Point["zone"] = "norte"): Point => ({ point_id: id, beach_id: beach, beach_name: beach, reference: "", municipality: "Florianópolis", zone, latitude: -27.5, longitude: -48.5, coord_source: "ima_map_payload", coord_precision_m: null, coord_reviewed_at: "2026-12-13", coord_notes: "" });
const san = (id: number, condition: SanitaryEntry["condition"], e: number | null = 10, date = "2026-12-07"): SanitaryEntry => ({ point_id: id, condition, collection_date: date, e_coli: e, history: [] });
const wx = (id: number, o: Partial<DayWeather> = {}): PointWeather => ({ point_id: id, grid_latitude: 0, grid_longitude: 0, days: [day(o)] });

describe("score", () => {
  it("pesos somam 100%", () => expect(Object.values(WEIGHTS).reduce((a, b) => a + b, 0)).toBeCloseTo(1));
  it("dia perfeito = 100", () => expect(comfortScore(day(), 10, [10]).total).toBe(100));
  it("vento forte derruba o score", () => expect(comfortScore(day({ wind_mean: 35, gust_max: 60 }), 10, [10]).total).toBe(65));
  it("sem E. coli numérico, componente de água neutro (50), nunca nota máxima", () => expect(waterSubscore(null, [])).toBe(50));
  it("sem E. coli da última coleta, histórico conhecido ainda conta", () => {
    // última ausente = 50 (70%); histórico 3/4 ≤800 = 75 (30%)
    expect(waterSubscore(null, [292, 223, 2723, 211])).toBeCloseTo(57.5);
  });
  it("valor censurado <10 entra pelo limite e mantém o histórico", () => {
    // última = 10 ⇒ 100 (70%); histórico 4/5 ≤800 = 80 (30%)
    expect(waterSubscore(10, [10, 292, 223, 2723, 211])).toBeCloseTo(94);
  });
  it("E. coli maior = água pior", () => expect(waterSubscore(500, [])).toBeLessThan(waterSubscore(50, [])));
});

describe("ranking", () => {
  it("impróprio nunca entra no Top 5, mesmo com o melhor clima", () => {
    const r = rankDay([pt(1, "a"), pt(2, "b")], [san(1, "IMPROPRIA", 1), san(2, "PROPRIA", 700)], [wx(1), wx(2, { wind_mean: 30 })], "2026-12-14");
    expect(r.top.map((t) => t.point.point_id)).toEqual([2]);
    expect(r.incomplete).toBe(true);
  });
  it("máximo 1 ponto por praia", () => {
    const r = rankDay([pt(1, "a"), pt(2, "a"), pt(3, "b")], [san(1, "PROPRIA"), san(2, "PROPRIA"), san(3, "PROPRIA")], [wx(1), wx(2), wx(3)], "2026-12-14");
    expect(r.top.map((t) => t.point.beach_id)).toEqual(["a", "b"]);
  });
  it("desempate: menor E. coli → coleta mais recente → zona nova", () => {
    const points = [pt(1, "a"), pt(2, "b"), pt(3, "c"), pt(4, "d", "sul")];
    const s = [san(1, "PROPRIA", 50), san(2, "PROPRIA", 10, "2026-12-01"), san(3, "PROPRIA", 10, "2026-12-07"), san(4, "PROPRIA", 50)];
    const r = rankDay(points, s, points.map((p) => wx(p.point_id)), "2026-12-14");
    expect(r.top.map((t) => t.point.point_id).slice(0, 2)).toEqual([3, 2]);
    expect(r.top[2].point.zone).toBe("sul"); // empate entre 1 e 4: prefere zona ainda não representada
  });
  it("determinístico: mesma entrada ⇒ mesmo Top 5 (caso dourado com dados reais)", async () => {
    const points = (await import("../data/points.json")).default as Point[];
    const ima = (await import("../data/ima-snapshot.json")).default as { entries: SanitaryEntry[] };
    const weather = (await import("../data/weather.json")).default as { points: PointWeather[] };
    const date = weather.points[0].days[0].date;
    const a = rankDay(points, ima.entries, weather.points, date).top.map((t) => t.point.point_id);
    const b = rankDay([...points].reverse(), [...ima.entries].reverse(), [...weather.points].reverse(), date).top.map((t) => t.point.point_id);
    expect(a).toEqual(b);
    expect(buildTop5(rankDay(points, ima.entries, weather.points, date).all).every((t) => t.sanitary.condition === "PROPRIA")).toBe(true);
  });
});
