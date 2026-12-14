import { Link } from "@/i18n/navigation";
import type { Locale, Messages } from "@/messages";

export function SiteFooter({ locale, m }: { locale: Locale; m: Messages }) {
  return (
    <footer className="mt-10 border-t bg-card pb-24 lg:pb-8">
      <div className="mx-auto grid max-w-6xl gap-3 px-4 py-6 text-sm text-muted-foreground">
        <p><strong className="text-foreground">{m.disclaimer}</strong> <a className="underline" href="https://balneabilidade.ima.sc.gov.br/">balneabilidade.ima.sc.gov.br</a></p>
        <p>{m.grid} <a className="underline" href="https://open-meteo.com/">Weather data by Open-Meteo.com</a> (CC BY 4.0)</p>
        <ul className="flex flex-wrap gap-x-4 gap-y-1">
          <li><Link className="underline" href="/metodologia" locale={locale}>{m.nav.method}</Link></li>
          <li><Link className="underline" href="/recomendacoes" locale={locale}>{m.nav.reco}</Link></li>
          <li><Link className="underline" href="/instagram" locale={locale}>{m.nav.instagram}</Link></li>
          <li><Link className="underline" href="/instalar" locale={locale}>{m.nav.install}</Link></li>
          <li><Link className="underline" href="/feedback" locale={locale}>{m.nav.feedback}</Link></li>
          <li><a className="underline" href="https://github.com/TommiL90/extensionista-2">GitHub</a></li>
        </ul>
        <p>{m.footerProject}</p>
      </div>
    </footer>
  );
}
