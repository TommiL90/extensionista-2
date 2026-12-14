import "server-only";
import type { Zone } from "@/lib/types";

/** Zona aproximada por praia (curadoria manual a partir do nome do balneário do IMA). */
const RULES: [RegExp, Zone][] = [
  [/Jardim Atl|Balne[áa]rio|Matadouro|Saudade|Praia do Meio|Itagua|Palmeiras|Bom Abrigo|Beira-Mar|Coqueiros|Estreito|Abra[ãa]o|Continente|Sambaqui|Cacup|Santo Ant|Ribeir[ãa]o|Tapera|Caiacang|Ponta de Baixo|Saco dos Lim|Sul da Ilha|Costeira|Itacorubi|Jo[ãa]o Paulo|Carvoeira|Naufragados/i, "centro"],
  [/Daniela|Jurer|Canasvieiras|Cachoeira|Ingleses|Brava|Ponta das Canas|Lagoinha|Santinho|Canajur|Forte/i, "norte"],
  [/Mo[çc]ambique|Barra da Lagoa|Mole|Joaquina|Galheta|Lagoa da Concei|Gravat/i, "leste"],
  [/Campeche|Morro das Pedras|Arma[çc][ãa]o|P[âa]ntano|Solid[ãa]o|Lagoa do Peri|A[çc]ores|Matadeiro|Lagoinha do Leste/i, "sul"],
];

export function zoneForBeach(name: string): Zone {
  for (const [re, z] of RULES) if (re.test(name)) return z;
  return "centro";
}

export function slugify(s: string): string {
  return s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
}
