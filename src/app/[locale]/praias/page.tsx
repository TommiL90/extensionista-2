import { BeachExplorer } from "@/components/beach-explorer";
import { FreshnessBar } from "@/components/freshness-bar";
import { pageMetadata, resolveLocale, type LocaleParams } from "@/lib/page";
import { plural } from "@/lib/format";
import { getRanking } from "@/server/data";
import { explorerData } from "@/server/explorer";
import { windFlow } from "@/server/explain";
import { HowToRead } from "@/components/conditions";

export async function generateMetadata({ params }: LocaleParams) {
  const { locale, m } = await resolveLocale(params);
  return pageMetadata(locale, "/praias", m.praiasTitle + " — QualPraia", m.praiasIntro);
}

export default async function Praias({ params }: LocaleParams) {
  const { locale, m } = await resolveLocale(params);
  const rank = getRanking();
  const { points, labels } = explorerData(rank, m, locale);
  const p = points.filter((x) => x.condition === "PROPRIA").length;
  const i = points.filter((x) => x.condition === "IMPROPRIA").length;
  const suspended = points.filter((x) => x.condition === "SUSPENSO").length;

  return (
    <div className="space-y-3 overflow-x-clip">
      <header className="space-y-1">
        <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">{m.praiasTitle}</h1>
        <p className="text-xs font-medium text-muted-foreground sm:text-sm">{plural(m.plurals.point, points.length, locale)} · {plural(m.plurals.proper, p, locale)} · {plural(m.plurals.improper, i, locale)}{suspended > 0 ? " · " + plural(m.plurals.suspended, suspended, locale) : ""}</p>
        <FreshnessBar locale={locale} m={m} />
      </header>

      <HowToRead t={m.tourist} locale={locale} />
      <BeachExplorer points={points} labels={labels} locale={locale} windFlow={windFlow(rank.all.map((r) => r.point), rank.date)} />

      <p className="text-xs text-muted-foreground sm:text-sm">{m.praiasIntro}</p>
    </div>
  );
}
