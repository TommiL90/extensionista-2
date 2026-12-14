import { Clock } from "lucide-react";
import { collectionRangeText, formatDateTime, getFreshness, ima, weather } from "@/server/data";
import { fmt, htmlLang, type Locale, type Messages } from "@/messages";

export function FreshnessBar({ locale, m }: { locale: Locale; m: Messages }) {
  const lang = htmlLang[locale];
  const f = getFreshness();
  const col = collectionRangeText(m, lang);
  return (
    <div className="space-y-2">
      <p className="flex flex-wrap items-center gap-1.5 text-sm text-muted-foreground">
        <Clock className="size-4" aria-hidden="true" />
        {fmt(m.freshness, { date: col, time: formatDateTime(weather.fetched_at, lang) })}
        <span aria-hidden="true">·</span>
        <a className="underline" href={ima.source_url}>IMA/SC nº {ima.report_number}</a>
      </p>
      {f.imaStale && (<p role="status" className="rounded-lg border border-stale-border bg-stale p-3 text-sm font-medium text-stale-foreground">{fmt(m.staleIma, { date: col })}</p>)}
      {f.weatherStale && (<p role="status" className="rounded-lg border border-stale-border bg-stale p-3 text-sm font-medium text-stale-foreground">{fmt(m.staleWeather, { time: formatDateTime(weather.fetched_at, lang) })}</p>)}
    </div>
  );
}
