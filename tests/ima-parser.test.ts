import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { parseEcoliResult, parseImaReportText } from "@/server/ima-parser";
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

describe("resultado de E. coli", () => {
  it("valor numérico simples", () => expect(parseEcoliResult("292")).toEqual({ e_coli: 292, e_coli_raw: "292" }));
  it("censurado abaixo do limite preserva o qualificador", () => {
    expect(parseEcoliResult("<10")).toEqual({ e_coli: 10, e_coli_raw: "<10" });
    expect(parseEcoliResult("< 20")).toEqual({ e_coli: 20, e_coli_raw: "<20" });
  });
  it("censurado acima do limite preserva o qualificador", () => expect(parseEcoliResult(">24196")).toEqual({ e_coli: 24196, e_coli_raw: ">24196" }));
  it("formato desconhecido não é adivinhado", () => expect(parseEcoliResult("ND")).toEqual({ e_coli: null, e_coli_raw: "ND" }));
  it("vazio é ausência de dado", () => expect(parseEcoliResult("")).toEqual({ e_coli: null, e_coli_raw: null }));
});

describe("frescor", () => {
  const ok = { ok: true, last_attempt_at: "", last_success_at: "", error: null };
  it("parser falhou ⇒ IMA desatualizado", () => {
    const f = computeFreshness({ ima: { ...ok, ok: false, error: "x" }, weather: ok }, "2026-12-11", "2026-12-13T20:00:00Z", new Date("2026-12-13T21:00:00Z"));
    expect(f).toEqual({ imaStale: true, weatherStale: false });
  });
  it("relatório velho ⇒ desatualizado", () => expect(computeFreshness({ ima: ok, weather: ok }, "2026-11-01", "2026-12-13T20:00:00Z", new Date("2026-12-13T21:00:00Z")).imaStale).toBe(true));
});
