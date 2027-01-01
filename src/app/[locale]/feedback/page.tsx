import { feedbackUrl } from "@/lib/safe-url";
import { pageMetadata, resolveLocale, type LocaleParams } from "@/lib/page";

export async function generateMetadata({ params }: LocaleParams) {
  const { locale, m } = await resolveLocale(params);
  const meta = pageMetadata(locale, "/feedback", m.feedbackTitle + " — QualPraia", m.feedbackText);
  return feedbackUrl ? meta : { ...meta, robots: { index: false } };
}

export default async function Feedback({ params }: LocaleParams) {
  const { m } = await resolveLocale(params);
  return (
    <div className="max-w-prose space-y-4">
      <h1 className="text-3xl font-extrabold">{m.feedbackTitle}</h1>
      {feedbackUrl && <p>{m.feedbackText}</p>}
      {feedbackUrl ? (<a href={feedbackUrl} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-12 items-center rounded-xl bg-primary px-5 font-semibold text-primary-foreground">{m.feedbackButton}</a>) : (<p className="rounded-lg bg-stale p-3 text-stale-foreground">{m.feedbackMissing}</p>)}
    </div>
  );
}
