"use client";
import type { ExplorerLabels, ExplorerPoint } from "./beach-explorer";
import type { Locale } from "@/messages";
import type { HomePointItem } from "@/server/view-models";

export interface HomeDeferredData {
  date: string;
  eligible: HomePointItem[];
  points: ExplorerPoint[];
  labels: ExplorerLabels;
}

const cache = new Map<Locale, Promise<HomeDeferredData>>();

/** Busca (uma vez por idioma) os dados diferidos da home, servidos estaticamente pelo próprio domínio. */
export function loadHomeDeferred(locale: Locale): Promise<HomeDeferredData> {
  let p = cache.get(locale);
  if (!p) {
    p = fetch(`/data/home/${locale}`, { credentials: "same-origin" }).then((r) => {
      if (!r.ok) throw new Error("home deferred data " + r.status);
      return r.json() as Promise<HomeDeferredData>;
    });
    p.catch(() => cache.delete(locale));
    cache.set(locale, p);
  }
  return p;
}
