import { CircleCheck, Clock, TriangleAlert } from "lucide-react";
import type { Condition } from "@/lib/types";
import { cn } from "@/lib/utils";

function DiamondX({ className }: { className?: string }) {
  return (<svg viewBox="0 0 24 24" className={className} aria-hidden="true" fill="none" stroke="currentColor" strokeWidth={2} strokeLinejoin="round"><path d="M12 2 22 12 12 22 2 12Z" /><path d="m9 9 6 6m0-6-6 6" /></svg>);
}

/** Estado sempre escrito + ícone + forma (nunca só cor). */
export function StatusBadge({ condition, label, className }: { condition: Condition; label: string; className?: string }) {
  const styles = { PROPRIA: "bg-propria text-propria-foreground border-propria-border", IMPROPRIA: "bg-impropria text-impropria-foreground border-impropria-border", SUSPENSO: "bg-stale text-stale-foreground border-stale-border border-dashed" }[condition];
  const Icon = condition === "PROPRIA" ? CircleCheck : condition === "IMPROPRIA" ? DiamondX : Clock;
  return (<span className={cn("inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-sm font-semibold", styles, className)}><Icon className="size-4 shrink-0" />{label}</span>);
}

export function GustBadge({ label }: { label: string }) {
  return (<span className="inline-flex items-center gap-1.5 rounded-full border border-warning-border bg-warning px-2.5 py-1 text-sm font-semibold text-warning-foreground"><TriangleAlert className="size-4" />{label}</span>);
}
