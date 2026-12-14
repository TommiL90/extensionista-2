import { safePhoneDigits } from "@/lib/safe-url";
import { cn } from "@/lib/utils";

/**
 * Espaço publicitário "Anuncie aqui": rótulo visível, tamanho reservado (sem layout shift).
 * O cartão inteiro é um link para iniciar conversa no WhatsApp do dono do site
 * (número em NEXT_PUBLIC_ADS_WHATSAPP, só dígitos com DDI; fora do repositório).
 * Sem a variável, mostra o espaço sem link. Sem scripts de terceiros.
 */
export function AdSlot({ label, placeholder, cta, message, size = "banner", className }: { label: string; placeholder: string; cta: string; message: string; size?: "banner" | "rectangle"; className?: string }) {
  const phone = safePhoneDigits(process.env.NEXT_PUBLIC_ADS_WHATSAPP);
  const content = (
    <>
      <p className="text-xs font-bold uppercase tracking-wide">{label}</p>
      <p className="mt-2 text-sm">{placeholder}</p>
      {phone ? <p className="mt-2 text-sm font-bold underline">{cta} →</p> : null}
    </>
  );
  const classes = cn("mx-auto block w-full rounded-xl border border-dashed border-patrocinio-foreground/40 bg-patrocinio p-3 text-patrocinio-foreground", size === "banner" ? "min-h-[100px] max-w-[728px]" : "min-h-[250px] max-w-[300px]", className);
  if (!phone) return <aside aria-label={label} className={classes}>{content}</aside>;
  return (
    <aside aria-label={label} className={classes}>
      <a href={"https://wa.me/" + phone + "?text=" + encodeURIComponent(message)} target="_blank" rel="noopener noreferrer" className="block">
        {content}
      </a>
    </aside>
  );
}
