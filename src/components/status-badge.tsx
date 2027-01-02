import { TriangleAlert } from "lucide-react";
import { CircleCheck, Clock } from "./sprite-icons";
import type { Condition } from "@/lib/types";
import { cn } from "@/lib/utils";
import type { ScoreBreakdown } from "@/server/score";

function DiamondX({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true" fill="none" stroke="currentColor" strokeWidth={2} strokeLinejoin="round">
      <path d="M12 2 22 12 12 22 2 12Z" />
      <path d="m9 9 6 6m0-6-6 6" />
    </svg>
  );
}

/** Estado sempre escrito + ícone + forma (nunca só cor). */
export function StatusBadge({
  condition,
  label,
  size = "md",
  className,
}: {
  condition: Condition;
  label: string;
  size?: "sm" | "md";
  className?: string;
}) {
  const styles = {
    PROPRIA: "bg-propria text-propria-foreground border-propria-border",
    IMPROPRIA: "bg-impropria text-impropria-foreground border-impropria-border",
    SUSPENSO: "bg-stale text-stale-foreground border-stale-border border-dashed",
  }[condition];
  const Icon = condition === "PROPRIA" ? CircleCheck : condition === "IMPROPRIA" ? DiamondX : Clock;
  const sizing = size === "sm" ? "px-2 py-0.5 text-xs gap-1" : "px-2.5 py-1 text-sm gap-1.5";
  const iconSize = size === "sm" ? "size-3.5" : "size-4";
  return (
    <span className={cn("inline-flex items-center rounded-full border font-semibold whitespace-nowrap", styles, sizing, className)}>
      <Icon className={cn(iconSize, "shrink-0")} aria-hidden="true" />
      {label}
    </span>
  );
}

export function GustBadge({ label, size = "md" }: { label: string; size?: "sm" | "md" }) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border border-warning-border bg-warning font-semibold text-warning-foreground whitespace-nowrap",
        size === "sm" ? "px-2 py-0.5 text-xs gap-1" : "px-2.5 py-1 text-sm gap-1.5",
      )}
    >
      <TriangleAlert className={size === "sm" ? "size-3.5 shrink-0" : "size-4 shrink-0"} aria-hidden="true" />
      {label}
    </span>
  );
}

/** Forma geométrica semântica compacta para Beadlines e trilhos de histórico. */
export function ShorelineBead({
  condition,
  label,
  size = "sm",
  active = false,
}: {
  condition: Condition;
  label?: string;
  size?: "xs" | "sm" | "md";
  active?: boolean;
}) {
  const dim = size === "xs" ? "size-2.5" : size === "sm" ? "size-3.5" : "size-4";
  const ring = active ? "ring-2 ring-primary ring-offset-1" : "";
  if (condition === "PROPRIA") {
    return <span title={label} aria-label={label} className={cn("inline-block shrink-0 rounded-full bg-propria-solid", dim, ring)} />;
  }
  if (condition === "IMPROPRIA") {
    return <span title={label} aria-label={label} className={cn("inline-block shrink-0 rotate-45 rounded-[2px] bg-impropria-solid scale-[0.82]", dim, ring)} />;
  }
  return <span title={label} aria-label={label} className={cn("inline-block shrink-0 rounded-full border-2 border-dashed border-stale-foreground bg-stale", dim, ring)} />;
}

/** Assinatura visual: barra proporcional 30/25/20/15/7/3 do conforto diário. */
export function ComfortBar({
  score,
  variant = "on-light",
  size = "sm",
  className,
}: {
  score: ScoreBreakdown;
  variant?: "on-dark" | "on-light";
  size?: "sm" | "md";
  className?: string;
}) {
  const segments: { key: keyof Omit<ScoreBreakdown, "total">; weight: number }[] = [
    { key: "water", weight: 30 },
    { key: "waves", weight: 25 },
    { key: "wind", weight: 20 },
    { key: "rain", weight: 15 },
    { key: "temp", weight: 7 },
    { key: "sky", weight: 3 },
  ];
  const track = variant === "on-dark" ? "bg-primary-foreground/20" : "bg-muted";
  const fill = variant === "on-dark" ? "bg-sun" : "bg-primary";
  const h = size === "md" ? "h-2" : "h-1.5";

  return (
    <div
      className={cn("flex w-full gap-1", className)}
      role="img"
      aria-label={`${score.total}/100`}
    >
      {segments.map((seg) => (
        <div
          key={seg.key}
          style={{ flexGrow: seg.weight }}
          className={cn("basis-0 overflow-hidden rounded-full", track, h)}
        >
          <div
            style={{ width: `${Math.max(4, Math.min(100, score[seg.key]))}%` }}
            className={cn("h-full rounded-full", fill)}
          />
        </div>
      ))}
    </div>
  );
}
