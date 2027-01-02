import { BookOpen, ChevronDown, TriangleAlert } from "lucide-react";
import { ArrowUp, Thermometer, Waves, Wind } from "./sprite-icons";
import { Link } from "@/i18n/navigation";
import type { ConditionsView } from "@/lib/conditions";
import { GUIDE } from "@/lib/guides";
import { cn } from "@/lib/utils";
import type { Locale } from "@/messages";
import type { TouristMessages } from "@/messages/tourist";

export function WindArrow({ to, className }: { to: number; className?: string }) {
  return <ArrowUp aria-hidden="true" strokeWidth={2.5} className={cn("size-8 shrink-0", className)} style={{ transform: `rotate(${to}deg)` }} />;
}

export function Conditions({ c, variant = "compact", dark = false }: { c: ConditionsView; variant?: "compact" | "full"; dark?: boolean }) {
  const items = [
    { key: "wind", Icon: Wind, label: c.windLabel, value: c.wind },
    { key: "waves", Icon: Waves, label: c.waveLabel, value: c.waves },
    { key: "temp", Icon: Thermometer, label: c.tempLabel, value: c.temp },
  ];
  return (
    <div data-conditions className="w-full min-w-0 space-y-2">
      {c.storm && (
        <p className="flex items-start gap-2 rounded-xl bg-warning px-3 py-2 text-sm font-bold text-warning-foreground">
          <TriangleAlert aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
          <span>{c.storm} · <a className="relative z-10 underline underline-offset-2" href="https://www.defesacivil.sc.gov.br/" target="_blank" rel="noopener noreferrer">{c.alerts}</a></span>
        </p>
      )}
      <p className={cn("text-sm font-bold leading-snug", variant === "full" && "text-base sm:text-lg")}>{c.why}</p>
      {c.rainDetail && <p className="text-sm tabular-nums">{c.rainDetail}</p>}
      <dl className="flex flex-wrap gap-1.5">
        {items.map(({ key, Icon, label, value }) => (
          <div key={key} className={cn("inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-semibold tabular-nums", dark ? "bg-primary-foreground/15 text-primary-foreground" : "bg-secondary text-secondary-foreground")}>
            <dt className="inline-flex items-center gap-1"><Icon className="size-3.5 shrink-0" aria-hidden="true" />{label}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
      {(c.relation || c.direction) && (
        <div className={cn("flex min-w-0 items-center gap-2.5", variant === "full" && "rounded-xl bg-secondary p-3 text-secondary-foreground")}>
          {c.arrow != null && <WindArrow to={c.arrow} className={variant === "full" ? "size-12 text-primary" : "size-7"} />}
          <div className="min-w-0 text-xs leading-snug">
            {c.relation && <p className={cn("font-semibold", variant === "full" && "text-base")}>{c.relation}</p>}
            {c.direction && (
              <p className={cn(variant === "full" && "mt-0.5 text-sm")}>
                {c.direction}
                {c.compass && <span className="ml-1.5 text-[11px] opacity-80">({c.compass})</span>}
              </p>
            )}
            {variant === "full" && c.gusts && <p className="mt-0.5">{c.wind} · {c.gusts}</p>}
          </div>
        </div>
      )}
    </div>
  );
}

export function HowToRead({ t, locale }: { t: TouristMessages; locale: Locale }) {
  return (
    <details className="group rounded-xl border bg-card px-3 text-sm">
      <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-2 py-3 font-semibold [&::-webkit-details-marker]:hidden">
        <span>{t.how}</span>
        <ChevronDown className="size-4 shrink-0 text-muted-foreground transition-transform duration-200 ease-(--ease-out) group-open:rotate-180" aria-hidden="true" />
      </summary>
      <div className="space-y-1 pb-3 text-muted-foreground">
        <p>{t.howText}</p>
        <p>{t.arrowNote}</p>
        <Link href={"/blog/" + GUIDE.wind} locale={locale} className="inline-flex min-h-11 items-center gap-1.5 font-semibold text-primary underline">
          <BookOpen className="size-4" aria-hidden="true" />{t.windGuide}
        </Link>
      </div>
    </details>
  );
}

export function WindMapLegend({ t, locale }: { t: TouristMessages; locale: Locale }) {
  return (
    <div data-wind-legend className="mt-2 space-y-1 rounded-xl border bg-card p-3 text-sm">
      <p className="flex items-start gap-2 font-semibold text-foreground">
        <ArrowUp className="mt-0.5 size-4 shrink-0 rotate-90 text-primary" aria-hidden="true" />
        <span>{t.mapLegend}</span>
      </p>
      <details className="group">
        <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-2 py-2.5 font-semibold text-primary [&::-webkit-details-marker]:hidden">
          <span>{t.mapTitle}</span>
          <ChevronDown className="size-4 shrink-0 transition-transform duration-200 ease-(--ease-out) group-open:rotate-180" aria-hidden="true" />
        </summary>
        <p className="pb-1.5 text-muted-foreground">{t.mapExplain}</p>
      </details>
      <Link href={"/blog/" + GUIDE.wind} locale={locale} className="inline-flex min-h-11 items-center gap-1.5 font-semibold text-primary underline">
        <BookOpen className="size-4" aria-hidden="true" />{t.windGuide}
      </Link>
    </div>
  );
}
