import "server-only";
import type { SanitaryEntry } from "@/lib/types";

export interface CollectionRange { from: string; to: string }

/**
 * Intervalo das datas de coleta mais recentes de cada ponto (cada entrada já guarda
 * a última coleta do próprio ponto). Pontos sem coleta (ex.: suspensos) são ignorados.
 */
export function collectionRange(entries: Pick<SanitaryEntry, "collection_date">[]): CollectionRange | null {
  const dates = entries.map((e) => e.collection_date).filter((d): d is string => Boolean(d)).sort();
  return dates.length ? { from: dates[0], to: dates[dates.length - 1] } : null;
}

export const isSingleDate = (r: CollectionRange) => r.from === r.to;
