import { pageMetadata, resolveLocale, type LocaleParams } from "@/lib/page";

export async function generateMetadata({ params }: LocaleParams) {
  const { locale, m } = await resolveLocale(params);
  return pageMetadata(locale, "/instalar", m.installTitle + " — QualPraia", m.installOffline);
}

export default async function Instalar({ params }: LocaleParams) {
  const { m } = await resolveLocale(params);
  return (
    <div className="max-w-prose space-y-4">
      <h1 className="text-3xl font-extrabold">{m.installTitle}</h1>
      <ol className="list-decimal space-y-2 pl-5"><li>{m.installIos}</li><li>{m.installAndroid}</li><li>{m.installDesktop}</li></ol>
      <p>{m.installOffline}</p>
    </div>
  );
}
