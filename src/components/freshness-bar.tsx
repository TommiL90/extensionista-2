import { Clock } from "./sprite-icons";
import { collectionRangeText, formatDateTime, getFreshness, ima, marineStale, weather } from "@/server/data";
import { fmt, htmlLang, type Locale, type Messages } from "@/messages";

export function FreshnessBar({ locale, m }: { locale: Locale; m: Messages }) {
  const lang = htmlLang[locale];
  const f = getFreshness();
  const col = collectionRangeText(m, lang);
  return (
    <div className="space-y-2">
      <p className="text-xs leading-snug text-muted-foreground sm:text-sm sm:leading-relaxed">
        <Clock className="mr-1.5 inline size-3.5 align-[-2px]" aria-hidden="true" />
        {fmt(m.freshness, { date: col, time: formatDateTime(weather.fetched_at, lang) })}
        {" · "}
        <a className="touch-inline underline hover:text-foreground" href={ima.source_url}>
          IMA/SC nº {ima.report_number}
        </a>
      </p>
      {f.imaStale && (
        <p role="status" className="rounded-xl border border-stale-border bg-stale p-3 text-sm font-medium text-stale-foreground">
          {fmt(m.staleIma, { date: col })}
        </p>
      )}
      {f.weatherStale && (
        <p role="status" className="rounded-xl border border-stale-border bg-stale p-3 text-sm font-medium text-stale-foreground">
          {fmt(m.staleWeather, { time: formatDateTime(weather.fetched_at, lang) })}
        </p>
      )}
      {marineStale() && (
        <p role="status" className="rounded-xl border border-stale-border bg-stale p-3 text-sm font-medium text-stale-foreground">
          {m.family.stale}
        </p>
      )}
    </div>
  );
}
