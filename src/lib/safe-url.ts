import type { Metadata } from "next";

/** Validação de URLs vindas de variáveis de ambiente (nunca confiar em configuração externa). */

/** URL https cujo host está na lista; caso contrário null. */
export function safeExternalUrl(raw: string | undefined, allowedHosts: readonly string[]): string | null {
  if (!raw) return null;
  try {
    const u = new URL(raw.trim());
    if (u.protocol !== "https:" || u.username || u.password) return null;
    return allowedHosts.includes(u.hostname.toLowerCase()) ? u.toString() : null;
  } catch {
    return null;
  }
}

/** Origem pública do site: https (ou http em localhost); senão o fallback. Sem barra final. */
export function safeSiteUrl(raw: string | undefined, fallback: string): string {
  if (!raw) return fallback;
  try {
    const u = new URL(raw.trim());
    const local = u.hostname === "localhost" || u.hostname === "127.0.0.1";
    if (u.protocol === "https:" || (local && u.protocol === "http:")) return u.origin;
  } catch {}
  return fallback;
}

export const FEEDBACK_FORM_HOSTS = ["docs.google.com", "forms.gle"] as const;
export const feedbackUrl = safeExternalUrl(process.env.NEXT_PUBLIC_FEEDBACK_FORM_URL, FEEDBACK_FORM_HOSTS);

/** Número de WhatsApp: só dígitos, 10 a 15 (E.164 com DDI); senão vazio. */
export function safePhoneDigits(raw: string | undefined): string {
  const d = (raw ?? "").replace(/\D/g, "");
  return d.length >= 10 && d.length <= 15 ? d : "";
}

/** Código de verificação de buscador (só o valor de content); vazio ou inválido não é publicado. */
export function safeVerificationCode(raw: string | undefined): string | null {
  const value = raw?.trim();
  if (!value) return null;
  return /^[A-Za-z0-9_-]{1,256}$/.test(value) ? value : null;
}

/** Metadados de verificação do Google Search Console e do Bing Webmaster Tools; undefined se nenhum estiver definido. */
export function siteVerification(google?: string, bing?: string): Metadata["verification"] {
  const g = safeVerificationCode(google);
  const b = safeVerificationCode(bing);
  if (!g && !b) return undefined;
  return {
    ...(g ? { google: g } : {}),
    ...(b ? { other: { "msvalidate.01": b } } : {}),
  };
}
