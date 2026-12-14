import { instagramTexts } from "@/server/instagram";
import { pageMetadata, resolveLocale, type LocaleParams } from "@/lib/page";

export async function generateMetadata({ params }: LocaleParams) {
  const { locale, m } = await resolveLocale(params);
  return { ...pageMetadata(locale, "/instagram", m.igTitle + " — QualPraia", m.metaDescription), robots: { index: false } };
}

export default async function Instagram({ params }: LocaleParams) {
  const { locale, m } = await resolveLocale(params);
  const { caption, alt } = instagramTexts(locale);
  const src = "/api/instagram/" + locale;
  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <div className="space-y-3">
        <h1 className="text-3xl font-extrabold">{m.igTitle}</h1>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={src} alt={alt} width={1080} height={1350} className="h-auto w-full max-w-md rounded-xl border" />
        <a href={src} download={"qualpraia-" + locale + ".png"} className="inline-flex min-h-12 items-center rounded-xl bg-primary px-5 font-semibold text-primary-foreground">{m.igDownload}</a>
      </div>
      <div className="space-y-3">
        <label className="block font-bold" htmlFor="cap">{m.igCaption}</label>
        <textarea id="cap" readOnly rows={12} className="w-full rounded-xl border border-input bg-card p-3 text-sm" defaultValue={caption} />
        <label className="block font-bold" htmlFor="alt">{m.igAlt}</label>
        <textarea id="alt" readOnly rows={4} className="w-full rounded-xl border border-input bg-card p-3 text-sm" defaultValue={alt} />
      </div>
    </div>
  );
}
