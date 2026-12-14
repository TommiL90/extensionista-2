import { cn } from "@/lib/utils";

/** Espaço publicitário: rótulo visível, cor Hibisco, tamanho reservado (sem layout shift). Sem scripts de terceiros no MVP. */
export function AdSlot({ label, placeholder, size = "banner", className }: { label: string; placeholder: string; size?: "banner" | "rectangle"; className?: string }) {
  return (
    <aside aria-label={label} className={cn("mx-auto w-full rounded-xl border border-dashed border-patrocinio-foreground/40 bg-patrocinio p-3 text-patrocinio-foreground", size === "banner" ? "min-h-[100px] max-w-[728px]" : "min-h-[250px] max-w-[300px]", className)}>
      <p className="text-xs font-bold uppercase tracking-wide">{label}</p>
      <p className="mt-2 text-sm">{placeholder}</p>
    </aside>
  );
}
