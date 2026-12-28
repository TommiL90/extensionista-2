import { InstallApp } from "@/components/install-app";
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
      <InstallApp labels={{ ios: m.installIos, android: m.installAndroid, desktop: m.installDesktop, button: m.ux.installButton, current: m.ux.installCurrent, installed: m.ux.installed }} />
      <p>{m.installOffline}</p>
    </div>
  );
}
