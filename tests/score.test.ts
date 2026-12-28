import { describe, expect, it } from "vitest";
import { comfortScore, waterSubscore, waveSubscore, windComponents, WEIGHTS } from "@/server/score";
import { circularWind, validateMarine, validateWeather } from "@/server/forecast-validation";
import { marineIsStale } from "@/server/freshness";
import { shoreBearing } from "@/server/shore";
import { buildTop5, rankDay } from "@/server/ranking";
import type { DayWeather, Point, PointWeather, SanitaryEntry } from "@/lib/types";

const day = (o: Partial<DayWeather> = {}): DayWeather => ({ date: "2026-12-14", temp_max: 28, apparent_mean: 27, wind_mean: 8, wind_dir: 90, gust_max: 18, precip_sum: 0, precip_prob_max: 0, cloud_mean: 0, uv_max: 8, weather_code: 0, ...o });
const pt = (id: number, beach: string, zone: Point["zone"] = "norte"): Point => ({ point_id: id, beach_id: beach, beach_name: beach, reference: "", municipality: "Florianópolis", zone, latitude: -27.5, longitude: -48.5, coord_source: "ima_map_payload", coord_precision_m: null, coord_reviewed_at: "2026-12-13", coord_notes: "" });
const san = (id: number, condition: SanitaryEntry["condition"], e: number | null = 10, date = "2026-12-07"): SanitaryEntry => ({ point_id: id, condition, collection_date: date, e_coli: e, history: [] });
const wx = (id: number, o: Partial<DayWeather> = {}): PointWeather => ({ point_id: id, grid_latitude: 0, grid_longitude: 0, days: [day(o)] });

describe("score", () => {
  it("pesos somam 100%", () => expect(Object.values(WEIGHTS).reduce((a, b) => a + b, 0)).toBeCloseTo(1));
  it("dia perfeito = 100", () => expect(comfortScore(day(), 10, [10], { shoreBearing: 0, sea: { wave_max: 0.3, wave_period_max: 6 } }).total).toBe(100));
  it("vento forte derruba o score", () => expect(comfortScore(day({ wind_mean: 35, gust_max: 60 }), 10, [10], { sea: { wave_max: 0.3, wave_period_max: 6 } }).total).toBe(80));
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

describe("score para banho em família", () => {
  const small = { wave_max: 0.3, wave_period_max: 6 };
  const big = { wave_max: 1.8, wave_period_max: 6 };
  // Praia voltada para o leste (90°).
  const onshore = day({ wind_mean: 25, gust_max: 35, wind_dir: 90 });
  const offshore = day({ wind_mean: 25, gust_max: 35, wind_dir: 270 });
  const cross = day({ wind_mean: 25, gust_max: 35, wind_dir: 0 });

  it("separa componentes do mar, da terra e laterais", () => {
    expect(windComponents(onshore, 90).relation).toBe("onshore");
    expect(windComponents(onshore, 90).onshore).toBeCloseTo(25);
    expect(windComponents(offshore, 90).relation).toBe("offshore");
    expect(windComponents(offshore, 90).onshore).toBeCloseTo(-25);
    expect(windComponents(cross, 90).relation).toBe("cross");
    expect(windComponents(cross, 90).cross).toBeCloseTo(25);
    expect(windComponents(day({ wind_mean: 4 }), 90).relation).toBe("calm");
  });
  it("mesmo vento: da terra > lateral > do mar", () => {
    const a = comfortScore(onshore, 10, [10], { shoreBearing: 90, sea: small });
    const b = comfortScore(cross, 10, [10], { shoreBearing: 90, sea: small });
    const c = comfortScore(offshore, 10, [10], { shoreBearing: 90, sea: small });
    expect(c.total).toBeGreaterThan(b.total);
    expect(b.total).toBeGreaterThan(a.total);
  });
  it("funciona na passagem pelo norte e penaliza vento muito forte da terra", () => {
    expect(windComponents(day({ wind_mean: 20, wind_dir: 350 }), 10).relation).toBe("onshore");
    const strong = comfortScore(day({ wind_mean: 60, gust_max: 90, wind_dir: 270 }), 10, [10], { shoreBearing: 90, sea: small });
    expect(strong.wind).toBe(0);
  });
  it("rajadas maiores reduzem a nota", () => {
    const a = comfortScore(day({ wind_mean: 20, gust_max: 25, wind_dir: 90 }), 10, [10], { shoreBearing: 90, sea: small });
    const b = comfortScore(day({ wind_mean: 20, gust_max: 50, wind_dir: 90 }), 10, [10], { shoreBearing: 90, sea: small });
    expect(b.wind).toBeLessThan(a.wind);
  });
  it("ondas pequenas pontuam mais que ondas grandes", () => {
    const a = comfortScore(day(), 10, [10], { sea: small });
    const b = comfortScore(day(), 10, [10], { sea: big });
    expect(a.waves).toBe(100);
    expect(b.waves).toBeLessThan(a.waves);
    expect(b.total).toBeLessThan(a.total);
    expect(waveSubscore({ wave_max: 2.5, wave_period_max: 8 })).toBe(0);
    expect(waveSubscore({ wave_max: 1, wave_period_max: 15 })).toBeLessThan(waveSubscore({ wave_max: 1, wave_period_max: 6 }));
  });
  it("ondas ausentes são neutras, nunca mar calmo", () => {
    expect(comfortScore(day(), 10, [10]).waves).toBe(50);
    expect(comfortScore(day(), 10, [10], { sea: { wave_max: 0, wave_period_max: 0, wave_available: false } }).waves).toBe(50);
    const ok = { ok: true, last_attempt_at: "2026-12-28T10:00:00Z", last_success_at: "2026-12-28T10:00:00Z", error: null };
    const now = new Date("2026-12-28T12:00:00Z");
    expect(marineIsStale({ ima: ok, weather: ok, marine: ok }, ok.last_attempt_at, now)).toBe(false);
    expect(marineIsStale({ ima: ok, weather: ok, marine: { ...ok, ok: false } }, ok.last_attempt_at, now)).toBe(true);
    expect(marineIsStale({ ima: ok, weather: ok }, ok.last_attempt_at, now)).toBe(true);
    expect(marineIsStale({ ima: ok, weather: ok, marine: ok }, "2026-12-27T10:00:00Z", now)).toBe(true);
  });
  it("lagoa usa o vento local em vez de ondas oceânicas", () => {
    const sc = comfortScore(onshore, 10, [10], { shoreBearing: 90, sea: big, lagoon: true });
    expect(sc.waves).toBe(sc.wind);
  });
  it("ranking com ondas mantém impróprio fora do Top 5", () => {
    const r = rankDay(
      [pt(1, "a"), pt(2, "b"), pt(3, "c")],
      [san(1, "IMPROPRIA"), san(2, "PROPRIA"), san(3, "PROPRIA")],
      [wx(1), wx(2), wx(3)],
      "2026-12-14",
      (p) => ({ shoreBearing: 90, sea: p.point_id === 2 ? big : small }),
    );
    expect(r.top.map((t) => t.point.point_id)).toEqual([3, 2]);
  });
  it("todos os pontos têm orientação aproximada; ponto movido perde a orientação", async () => {
    const points = (await import("../data/points.json")).default as Point[];
    for (const p of points) {
      const b = shoreBearing(p);
      expect(b).not.toBeNull();
      expect(b!).toBeGreaterThanOrEqual(0);
      expect(b!).toBeLessThan(360);
    }
    expect(shoreBearing({ ...points[0], latitude: points[0].latitude + 0.02 })).toBeNull();
  });
});

describe("validação da previsão", () => {
  it("média circular do vento atravessa o norte", () => {
    expect([0, 360]).toContain(circularWind([350, 10], [10, 10]));
    expect(circularWind([90, 90], [5, 10])).toBe(90);
    expect(circularWind([null, null], [5, 10])).toBeNull();
  });
  it("rejeita ondas ausentes, negativas ou com tamanho errado", () => {
    const ok = { time: ["a", "b"], wave_height: [0.5, null], wave_period: [6, 7] };
    expect(() => validateMarine(ok)).not.toThrow();
    expect(() => validateMarine({ time: ["a"], wave_period: [6] })).toThrow();
    expect(() => validateMarine({ ...ok, wave_height: [-1, 1] })).toThrow();
    expect(() => validateMarine({ ...ok, wave_height: [1] })).toThrow();
    expect(() => validateWeather({ time: ["a"] })).toThrow();
  });
});
