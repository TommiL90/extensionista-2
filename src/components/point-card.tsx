import { CloudRain, Wind } from "lucide-react";
import { Link } from "@/i18n/navigation";
import type { RankedPoint } from "@/server/ranking";
import { htmlLang, type Locale, type Messages } from "@/messages";
import { formatDate } from "@/server/data";
import { weatherText } from "@/lib/weather-values";
import { GustBadge, StatusBadge } from "./status-badge";

export function TopCard({ r, rank, locale, m }: { r: RankedPoint; rank: number; locale: Locale; m: Messages }) {
  return (
    <li className="group relative flex gap-3 rounded-2xl border bg-card p-4 shadow-sm transition-transform hover:-translate-y-0.5 focus-within:ring-2 focus-within:ring-ring" data-point={r.point.point_id}>
      <span className={"font-display flex size-12 shrink-0 items-center justify-center rounded-full text-xl " + (rank === 1 ? "bg-sun text-sun-foreground" : "bg-primary text-primary-foreground")} aria-label={"#" + rank}>{rank}</span>
      <div className="min-w-0 flex-1 space-y-1.5">
        <h3 className="text-lg font-bold leading-tight">
          <Link href={"/pontos/" + r.point.point_id} locale={locale} className="card-link after:absolute after:inset-0">{r.point.beach_name}</Link>
        </h3>
        <p className="text-sm text-muted-foreground">{m.point} {r.point.point_id} · {m.zones[r.point.zone]}</p>
        <p className="text-sm text-muted-foreground">{m.collection}: {r.sanitary.collection_date ? <time dateTime={r.sanitary.collection_date}>{formatDate(r.sanitary.collection_date, htmlLang[locale])}</time> : m.notAvailable}</p>
        <div className="flex flex-wrap gap-1.5"><StatusBadge condition={r.sanitary.condition} label={m.status[r.sanitary.condition]} />{r.gustWarning && <GustBadge label={m.gust} />}</div>
        {r.day && (
          <p className="flex flex-wrap gap-x-4 gap-y-1 text-sm">
            <span className="inline-flex items-center gap-1"><Wind className="size-4" aria-hidden="true" />{m.wind}: {weatherText(r.day.wind_mean, " km/h", m.notAvailable)} ({m.gusts} {weatherText(r.day.gust_max, "", m.notAvailable)})</span>
            <span className="inline-flex items-center gap-1"><CloudRain className="size-4" aria-hidden="true" />{m.rain}: {r.day.precip_sum} mm · {r.day.precip_prob_max}%</span>
          </p>
        )}
      </div>
      {r.score && (<div className="text-right"><span className="font-display block text-2xl">{r.score.total}</span><span className="text-xs text-muted-foreground">{m.score}/100</span></div>)}
    </li>
  );
}
