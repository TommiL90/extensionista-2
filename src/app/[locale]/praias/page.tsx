import { Suspense } from "react";
import { BeachExplorer } from "@/components/beach-explorer";
import { FreshnessBar } from "@/components/freshness-bar";
import { pageMetadata, resolveLocale, type LocaleParams } from "@/lib/page";
import { fmt } from "@/messages";
import { getRanking } from "@/server/data";
import { explorerData } from "@/server/explorer";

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

  return (
    <div className="space-y-3 overflow-x-clip">
      <header className="space-y-1">
        <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">{m.praiasTitle}</h1>
        <p className="text-xs font-medium text-muted-foreground sm:text-sm">{fmt(m.pointsCount, { n: points.length, p, i })}</p>
        <FreshnessBar locale={locale} m={m} />
      </header>

      <Suspense fallback={<div className="h-96 animate-pulse rounded-2xl bg-muted" />}>
        <BeachExplorer points={points} labels={labels} locale={locale} />
      </Suspense>

      <p className="text-xs text-muted-foreground sm:text-sm">{m.praiasIntro}</p>
    </div>
  );
}
