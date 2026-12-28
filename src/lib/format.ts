import type { Locale, Messages } from "@/messages";

export type PluralForms = { one: string; few: string; many: string };
export type Plurals = Messages["plurals"];

export function plural(forms: PluralForms, n: number, locale: Locale, vars: Record<string, string | number> = {}): string {
  const category = n === 0 && locale !== "ru" ? "other" : new Intl.PluralRules(locale).select(n);
  const form = category === "one" ? forms.one : category === "few" ? forms.few : forms.many;
  const values: Record<string, string | number> = { n, ...vars };
  return form.replace(/\{(\w+)\}/g, (_, k) => String(values[k] ?? ""));
}

export function fill(tpl: string, vars: Record<string, string | number>): string {
  return tpl.replace(/\{(\w+)\}/g, (_, k) => String(vars[k] ?? ""));
}

export function formatEditorialDate(iso: string, locale: Locale): string {
  return new Intl.DateTimeFormat(locale === "pt" ? "pt-BR" : locale, {
    day: "numeric", month: "long", year: "numeric", timeZone: "UTC",
  }).format(new Date(iso + "T12:00:00Z"));
}
