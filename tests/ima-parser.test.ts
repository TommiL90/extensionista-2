import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { parseImaReportText } from "@/server/ima-parser";
import { computeFreshness } from "@/server/freshness";

const text = readFileSync(new URL("./fixtures/ima-relatorio-2-2026-12-11.txt", import.meta.url), "utf8");

describe("parser IMA", () => {
  const r = parseImaReportText(text);
  it("lê o cabeçalho", () => { expect(r.report_number).toBe("2"); expect(r.report_date).toBe("2026-12-11"); });
  it("83 pontos de Florianópolis: 61 próprios e 22 impróprios", () => {
    expect(r.points).toHaveLength(83);
    expect(r.points.filter((p) => p.condition === "PROPRIA")).toHaveLength(61);
  });
  it("pontos 94 e 96 suspensos", () => expect(r.suspended).toEqual([94, 96]));
  it("fail-closed com texto inválido", () => expect(() => parseImaReportText("RELATÓRIO Nº 3 DATA: 01/01/2027")).toThrow());
});

describe("frescor", () => {
  const ok = { ok: true, last_attempt_at: "", last_success_at: "", error: null };
  it("parser falhou ⇒ IMA desatualizado", () => {
    const f = computeFreshness({ ima: { ...ok, ok: false, error: "x" }, weather: ok }, "2026-12-11", "2026-12-13T20:00:00Z", new Date("2026-12-13T21:00:00Z"));
    expect(f).toEqual({ imaStale: true, weatherStale: false });
  });
  it("relatório velho ⇒ desatualizado", () => expect(computeFreshness({ ima: ok, weather: ok }, "2026-11-01", "2026-12-13T20:00:00Z", new Date("2026-12-13T21:00:00Z")).imaStale).toBe(true));
});
