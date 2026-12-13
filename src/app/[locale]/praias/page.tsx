import { BeachExplorer } from "@/components/beach-explorer";
import { FreshnessBar } from "@/components/freshness-bar";
import { getRanking } from "@/server/data";
import { explorerData } from "@/server/explorer";
import { pageMetadata, resolveLocale, type LocaleParams } from "@/lib/page";
import { fmt } from "@/messages";

export async function generateMetadata({ params }: LocaleParams) {
  const { locale, m } = await resolveLocale(params);
  return pageMetadata(locale, "/praias", m.allPoints + " — QualPraia", m.metaDescription);
}

export default async function Praias({ params }: LocaleParams) {
  const { locale, m } = await resolveLocale(params);
  const rank = getRanking();
  const { points, labels } = explorerData(rank, m, locale);
  const p = points.filter((x) => x.condition === "PROPRIA").length, i = points.filter((x) => x.condition === "IMPROPRIA").length;
  return (
    <div className="space-y-4">
      <h1 className="text-3xl font-extrabold">{m.allPoints}</h1>
      <p>{fmt(m.pointsCount, { n: points.length, p, i })}</p>
      <FreshnessBar locale={locale} m={m} />
      <BeachExplorer points={points} labels={labels} locale={locale} />
    </div>
  );
}
