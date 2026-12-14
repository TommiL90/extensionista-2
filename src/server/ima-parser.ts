import "server-only";
/**
 * Parser determinístico do relatório PDF de balneabilidade do IMA/SC.
 * Recebe o texto extraído do PDF e devolve os pontos de Florianópolis.
 * Fail-closed: lança erro se a estrutura esperada não for encontrada.
 */
import type { Condition } from "@/lib/types";

export interface ParsedPoint {
  point_number: number;
  beach_name: string;
  collection_date: string; // ISO yyyy-mm-dd
  condition: Condition;
}

export interface ParsedReport {
  report_number: string;
  report_date: string; // ISO
  points: ParsedPoint[];
  suspended: number[];
}

/**
 * Resultado de E. coli das análises por ponto (`relatorio/analisesPonto`).
 * O IMA publica valores censurados com qualificador ("<10", "<20", ">24196"):
 * o limite é o valor numérico utilizável no score (ex.: "<10" é, no máximo, 10)
 * e o texto original é preservado em `e_coli_raw` para exibição honesta.
 * Formato desconhecido não é adivinhado: `e_coli` fica null (regra neutra no
 * score) e o texto original é mantido.
 */
export function parseEcoliResult(raw: string | null | undefined): { e_coli: number | null; e_coli_raw: string | null } {
  const text = (raw ?? "").trim();
  if (!text) return { e_coli: null, e_coli_raw: null };
  const m = text.match(/^([<>]?)\s*(\d+)$/);
  if (!m) return { e_coli: null, e_coli_raw: text };
  return { e_coli: Number(m[2]), e_coli_raw: m[1] + m[2] };
}

const toIso = (br: string) => {
  const [d, m, y] = br.split("/");
  return y + "-" + m + "-" + d;
};

export function parseImaReportText(raw: string): ParsedReport {
  const text = raw.replace(/\r/g, "").replace(/[ \t]+/g, " ");
  const num = text.match(/RELAT[ÓO]RIO N[ºo°] ?(\d+)/i);
  const date = text.match(/DATA: ?(\d{2}\/\d{2}\/\d{4})/);
  if (!num || !date) throw new Error("Cabeçalho do relatório não encontrado");

  const start = text.search(/Florian[óo]polis\s*\n?\s*BALNE[ÁA]RIO \/ LOCAL DE COLETA/i);
  if (start < 0) throw new Error("Seção de Florianópolis não encontrada");
  const rest = text.slice(start + 15);
  const end = rest.search(/\n\s*(Garopaba|Governador Celso Ramos)\s*\n\s*BALNE[ÁA]RIO/i);
  const section = end > 0 ? rest.slice(0, end) : rest;

  const points: ParsedPoint[] = [];
  const re = /([A-ZÁÉÍÓÚÂÊÔÃÕÇ][^\n()]*?) \(Ponto (\d{1,3})\)([\s\S]*?)(\d{2}\/\d{2}\/\d{4})\s*(PR[ÓO]PRIA|IMPR[ÓO]PRIA)/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(section))) {
    points.push({
      point_number: Number(m[2]),
      beach_name: m[1].trim(),
      collection_date: toIso(m[4]),
      condition: m[5].toUpperCase().startsWith("IMP") ? "IMPROPRIA" : "PROPRIA",
    });
  }
  const suspended = [...text.matchAll(/Florian[óo]polis — [^\n]*\(Ponto (\d+)\)[^\n]*\n/g)]
    .filter((x) => /SUSPENS/i.test(text.slice(Math.max(0, (x.index ?? 0) - 400), x.index)))
    .map((x) => Number(x[1]));

  validateReport(points);
  return { report_number: num[1], report_date: toIso(date[1]), points, suspended };
}

export function validateReport(points: ParsedPoint[]) {
  if (points.length < 50) throw new Error("Poucos pontos de Florianópolis: " + points.length);
  const ids = new Set(points.map((p) => p.point_number));
  if (ids.size !== points.length) throw new Error("Pontos duplicados no relatório");
  for (const p of points) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(p.collection_date)) throw new Error("Data inválida no ponto " + p.point_number);
  }
}
