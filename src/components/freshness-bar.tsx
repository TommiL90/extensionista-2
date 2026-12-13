import { Clock } from "lucide-react";
import { formatDate, formatDateTime, getFreshness, ima, latestCollection, weather } from "@/lib/data";
import { fmt, htmlLang, type Locale, type Messages } from "@/messages";

export function FreshnessBar({ locale, m }: { locale: Locale; m: Messages }) {
  const lang = htmlLang[locale];
  const f = getFreshness();
  const col = latestCollection();
  return (
    <div className="space-y-2">
      <p className="flex flex-wrap items-center gap-1.5 text-sm text-muted-foreground">
        <Clock className="size-4" aria-hidden="true" />
        {fmt(m.freshness, { date: formatDate(col, lang), time: formatDateTime(weather.fetched_at, lang) })}
        <span aria-hidden="true">·</span>
        <a className="underline" href={ima.source_url}>IMA/SC nº {ima.report_number}</a>
      </p>
      {f.imaStale && (<p role="status" className="rounded-lg border border-stale-border bg-stale p-3 text-sm font-medium text-stale-foreground">{fmt(m.staleIma, { date: formatDate(col, lang) })}</p>)}
      {f.weatherStale && (<p role="status" className="rounded-lg border border-stale-border bg-stale p-3 text-sm font-medium text-stale-foreground">{fmt(m.staleWeather, { time: formatDateTime(weather.fetched_at, lang) })}</p>)}
    </div>
  );
}
