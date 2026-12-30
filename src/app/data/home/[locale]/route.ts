import { locales, messages, type Locale } from "@/messages";
import { getRanking } from "@/server/data";
import { explorerData } from "@/server/explorer";
import { buildHomeData } from "@/server/view-models";

// Dados da home que só são necessários depois de uma interação (filtros do Top 5, "perto de mim")
// ou quando o mapa de vento entra na tela. Ficam fora do HTML inicial para deixá-lo leve.
// Só campos de exibição já calculados no servidor: nada de breakdown do score nem eColiRaw.
export const dynamic = "force-static";
export const dynamicParams = false;
export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export async function GET(_req: Request, { params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const l = (locales as readonly string[]).includes(locale) ? (locale as Locale) : "pt";
  const rank = getRanking();
  const { eligible } = buildHomeData(rank, l);
  const { points, labels } = explorerData(rank, messages[l], l);
  return Response.json(
    { date: rank.date, eligible, points, labels },
    { headers: { "Cache-Control": "public, max-age=300, stale-while-revalidate=3600" } },
  );
}
