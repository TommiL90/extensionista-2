/** Mantém a query e o fragmento atuais ao trocar de idioma. */
export function preserveLocation(pathname: string, search: string, hash = ""): string {
  const query = search && !search.startsWith("?") ? "?" + search : search;
  const fragment = hash && !hash.startsWith("#") ? "#" + hash : hash;
  return pathname + (query === "?" ? "" : query) + (fragment === "#" ? "" : fragment);
}

/** Aceita somente uma query salva da lista de praias; nunca uma URL externa. */
export function beachesReturnPath(savedQuery: string | null): string {
  if (!savedQuery) return "/praias";
  const q = savedQuery.startsWith("?") ? savedQuery.slice(1) : savedQuery;
  const allowed = new Set(["view", "zone", "status", "sport", "q", "point", "sort"]);
  const out = new URLSearchParams();
  for (const [k, v] of new URLSearchParams(q)) {
    if (allowed.has(k)) out.append(k, v);
  }
  const qs = out.toString();
  return "/praias" + (qs ? "?" + qs : "");
}
