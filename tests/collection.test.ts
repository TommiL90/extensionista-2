import { describe, expect, it } from "vitest";
import { collectionRange, isSingleDate } from "@/server/collection";
import { collectionDates, collectionRangeText, formatDayMonth, ima } from "@/server/data";
import { instagramTexts } from "@/server/instagram";
import { messages } from "@/messages";

const e = (collection_date: string | null) => ({ collection_date });

describe("data de coleta por ponto", () => {
  it("intervalo = menor e maior data de coleta entre os pontos", () => {
    expect(collectionRange([e("2026-12-09"), e("2026-12-07"), e("2026-12-08")])).toEqual({ from: "2026-12-07", to: "2026-12-09" });
  });
  it("ignora pontos sem coleta (suspensos)", () => {
    expect(collectionRange([e(null), e("2026-12-08"), e(null)])).toEqual({ from: "2026-12-08", to: "2026-12-08" });
    expect(collectionRange([e(null)])).toBeNull();
  });
  it("data única quando todos coincidem", () => {
    const r = collectionRange([e("2026-12-07"), e("2026-12-07")])!;
    expect(isSingleDate(r)).toBe(true);
    expect(collectionRangeText(messages.pt, "pt-BR", r)).toBe("Coleta do IMA: 07/12/2026");
  });
  it("texto do intervalo localizado nos 4 idiomas", () => {
    const r = { from: "2026-12-07", to: "2026-12-09" };
    expect(collectionRangeText(messages.pt, "pt-BR", r)).toBe("Coletas de 07/12 a 09/12");
    expect(collectionRangeText(messages.es, "es", r)).toBe("Muestras del 07/12 al 09/12");
    expect(collectionRangeText(messages.en, "en-GB", r)).toMatch(/^Samples from \d\d\/\d\d to \d\d\/\d\d$/);
    expect(collectionRangeText(messages.ru, "ru", r)).toMatch(/^Отбор проб с \d\d\.\d\d по \d\d\.\d\d$/);
    expect(formatDayMonth("2026-12-07", "pt-BR")).toBe("07/12");
  });
  it("data da coleta do relatório consta no histórico (que pode ter coleta mais nova)", () => {
    for (const x of ima.entries) {
      if (x.history.length && x.collection_date) {
        // O IMA pode publicar análise nova em analisesPonto antes do próximo
        // relatório PDF: o histórico fica mais novo que a coleta do relatório.
        // A condição exibida continua sendo a do relatório oficial.
        expect(x.history.map((h) => h.date)).toContain(x.collection_date);
        expect(x.collection_date <= [...x.history.map((h) => h.date)].sort().at(-1)!).toBe(true);
      }
    }
    const r = collectionDates()!;
    expect(r.from <= r.to).toBe(true);
  });
  it("legenda do Instagram traz a data de coleta de cada ponto do Top 5", () => {
    const { rank, caption } = instagramTexts("pt");
    for (const t of rank.top) {
      if (t.sanitary.collection_date) expect(caption).toContain("Data da coleta: " + t.sanitary.collection_date.split("-").reverse().join("/"));
    }
  });
});
