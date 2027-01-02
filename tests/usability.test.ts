import { describe, expect, it } from "vitest";
import { distanceKm, formatDistance, nearestSuitable, sortByDistance } from "@/lib/geo";
import { formatEditorialDate, plural } from "@/lib/format";
import { beachesReturnPath, preserveLocation } from "@/lib/navigation-url";
import { messages } from "@/messages";
import { getRanking } from "@/server/data";
import { GET as getPoints } from "@/app/data/pontos.json/route";
import { GET as getTop5 } from "@/app/data/top5.json/route";
import { explorerData } from "@/server/explorer";
import { buildHomeData, findCleanAlternative } from "@/server/view-models";
import type { Condition } from "@/lib/types";

describe("distância", () => {
  const origin = { lat: -27.6, lng: -48.5 };
  const pts = [
    { id: 1, beachId: "a", lat: -27.7, lng: -48.5, condition: "PROPRIA" as Condition },
    { id: 2, beachId: "b", lat: -27.601, lng: -48.5, condition: "IMPROPRIA" as Condition },
    { id: 3, beachId: "a", lat: -27.61, lng: -48.5, condition: "PROPRIA" as Condition },
    { id: 4, beachId: "c", lat: -27.62, lng: -48.5, condition: "PROPRIA" as Condition },
    { id: 5, beachId: "d", lat: -27.602, lng: -48.5, condition: "SUSPENSO" as Condition },
  ];

  it("calcula a distância em linha reta", () => {
    expect(distanceKm(origin, origin)).toBe(0);
    expect(distanceKm(origin, { lat: -27.7, lng: -48.5 })).toBeCloseTo(11.12, 1);
  });

  it("ordena por distância sem alterar a lista original", () => {
    const before = pts.map((p) => p.id);
    expect(sortByDistance(pts, origin).map((p) => p.id)).toEqual([2, 5, 3, 4, 1]);
    expect(pts.map((p) => p.id)).toEqual(before);
  });

  it("perto de mim mostra só praias próprias, uma por praia", () => {
    expect(nearestSuitable(pts, origin).map((p) => p.id)).toEqual([3, 4]);
    expect(nearestSuitable(pts, origin, 1).map((p) => p.id)).toEqual([3]);
    expect(nearestSuitable([], origin)).toEqual([]);
  });

  it("formata metros e quilômetros", () => {
    expect(formatDistance(0.45, "pt")).toContain("450");
    expect(formatDistance(2.34, "es")).toContain("2,3");
    expect(formatDistance(2.34, "en")).toContain("2.3");
  });

  it("sugere o trecho próprio realmente mais próximo", () => {
    const rank = getRanking();
    for (const current of rank.all.filter((r) => r.sanitary.condition !== "PROPRIA")) {
      const alt = findCleanAlternative(rank, current);
      expect(alt).not.toBeNull();
      const chosen = rank.all.find((r) => r.point.point_id === alt!.pointId)!;
      expect(chosen.sanitary.condition).toBe("PROPRIA");
      const from = { lat: current.point.latitude, lng: current.point.longitude };
      const min = Math.min(...rank.all.filter((r) => r.sanitary.condition === "PROPRIA")
        .map((r) => distanceKm(from, { lat: r.point.latitude, lng: r.point.longitude })));
      expect(alt!.distanceKm).toBeCloseTo(min, 6);
    }
  });
});

describe("plurais", () => {
  it("concorda em pt, es e en", () => {
    expect(plural(messages.pt.plurals.beach, 1, "pt")).toBe("1 praia");
    expect(plural(messages.pt.plurals.beach, 0, "pt")).toBe("0 praias");
    expect(plural(messages.pt.plurals.rescue, 1, "pt")).toBe("Há 1 trecho próprio nesta praia");
    expect(plural(messages.es.plurals.point, 1, "es")).toBe("1 punto");
    expect(plural(messages.es.plurals.point, 3, "es")).toBe("3 puntos");
    expect(plural(messages.en.plurals.beach, 1, "en")).toBe("1 beach");
    expect(plural(messages.en.plurals.beach, 2, "en")).toBe("2 beaches");
  });

  it("usa as três formas do russo", () => {
    expect([1, 2, 5, 11, 21, 22, 25].map((n) => plural(messages.ru.plurals.beach, n, "ru")))
      .toEqual(["1 пляж", "2 пляжа", "5 пляжей", "11 пляжей", "21 пляж", "22 пляжа", "25 пляжей"]);
  });

  it("formata datas editoriais por idioma", () => {
    expect(formatEditorialDate("2026-12-13", "pt")).toBe("13 de dezembro de 2026");
    expect(formatEditorialDate("2026-12-13", "es")).toBe("13 de diciembre de 2026");
    expect(formatEditorialDate("2026-12-13", "en")).toBe("December 13, 2026");
    expect(formatEditorialDate("2026-12-13", "ru")).toBe("13 декабря 2026 г.");
  });
});

describe("URL ao trocar de idioma", () => {
  it("preserva filtros, parâmetros repetidos e fragmento", () => {
    expect(preserveLocation("/praias", "?view=map&zone=norte&q=Jurer%C3%AA&point=18", "#mapa"))
      .toBe("/praias?view=map&zone=norte&q=Jurer%C3%AA&point=18#mapa");
    expect(preserveLocation("/praias", "q=a&q=b")).toBe("/praias?q=a&q=b");
    expect(preserveLocation("/", "")).toBe("/");
    expect(preserveLocation("/praias", "?", "#")).toBe("/praias");
  });

  it("volta para a lista só com filtros conhecidos", () => {
    expect(beachesReturnPath("zone=sul&sort=name&redirect=https://example.com")).toBe("/praias?zone=sul&sort=name");
    expect(beachesReturnPath(null)).toBe("/praias");
    expect(beachesReturnPath("")).toBe("/praias");
  });
});

describe("dados enviados ao cliente", () => {
  it("não envia breakdown nem eColiRaw nas listas", () => {
    const rank = getRanking();
    const home = buildHomeData(rank, "pt");
    const explorer = explorerData(rank, messages.pt, "pt");
    for (const p of [...home.top5, ...home.eligible, ...explorer.points]) {
      expect(p).not.toHaveProperty("breakdown");
      expect(p).not.toHaveProperty("eColiRaw");
    }
  });
  it("não publica e_coli_raw nos JSON abertos", async () => {
    const points = await getPoints().json();
    const top = await getTop5().json();
    expect(points.points.length).toBeGreaterThan(0);
    expect(top.top5.length).toBeGreaterThan(0);
    for (const p of [...points.points, ...top.top5]) {
      expect(p).not.toHaveProperty("e_coli_raw");
      expect(p).toHaveProperty("e_coli");
      expect(p).toHaveProperty("collection_date");
    }
    expect(JSON.stringify([points, top])).not.toContain("e_coli_raw");
  });
  it("normaliza espaços duplos nos nomes e referências dos pontos", async () => {
    const points = await getPoints().json();
    for (const p of points.points) {
      expect(p.beach_name).not.toMatch(/\s{2,}/);
      expect(p.reference).not.toMatch(/\s{2,}/);
    }
  });
});
