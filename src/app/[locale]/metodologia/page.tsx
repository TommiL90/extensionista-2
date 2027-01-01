import { JsonLd } from "@/components/json-ld";
import { ima } from "@/server/data";
import { pageMetadata, resolveLocale, type LocaleParams } from "@/lib/page";
import { SCORE_VERSION, WEIGHTS } from "@/server/score";
import { fmt } from "@/messages";

export async function generateMetadata({ params }: LocaleParams) {
  const { locale, m } = await resolveLocale(params);
  return pageMetadata(locale, "/metodologia", m.methodTitle + " — QualPraia", m.methodText.slice(0, 155));
}

export default async function Metodologia({ params }: LocaleParams) {
  const { m } = await resolveLocale(params);
  return (
    <article className="max-w-prose space-y-6">
      <JsonLd data={{ "@context": "https://schema.org", "@type": "FAQPage", mainEntity: m.faq.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) }} />
      <h1 className="text-3xl font-extrabold">{m.methodTitle}</h1>
      <p>{m.methodText}</p>
      <p className="font-semibold">{m.disclaimer}</p>
      <p>{m.ranking.stormNote}</p>
      <p>{m.ranking.sportOrder}</p>
      <section className="space-y-2"><h2 className="text-2xl font-extrabold">{fmt(m.weightsTitle, { v: SCORE_VERSION })}</h2>
        <ul className="list-disc pl-5">{(Object.keys(WEIGHTS) as (keyof typeof WEIGHTS)[]).map((k) => <li key={k}>{m.weights[k]}: <strong>{Math.round(WEIGHTS[k] * 100)}%</strong></li>)}</ul>
      </section>
      <section className="space-y-3">
        <h2 className="text-2xl font-extrabold">{m.family.title}</h2>
        <p>{m.family.rationale}</p>
        <h3 className="text-xl font-bold">{m.family.windTitle}</h3><p>{m.family.wind}</p>
        <h3 className="text-xl font-bold">{m.family.orientTitle}</h3><p>{m.family.orient} <a className="underline" href="https://www.openstreetmap.org/copyright">© OpenStreetMap</a></p>
        <h3 className="text-xl font-bold">{m.family.waveTitle}</h3><p>{m.family.wave}</p>
        <p>{fmt(m.ranking.lagoonNote, { n: Math.round((WEIGHTS.wind + WEIGHTS.waves) * 100) })}</p>
        <p>{m.family.grid}</p>
        <h3 className="text-xl font-bold">{m.family.failTitle}</h3><p>{m.family.fail}</p>
      </section>
      <section className="space-y-2"><h2 className="text-2xl font-extrabold">{m.tiesTitle}</h2><p>{m.ties}</p><p>{m.grid}</p></section>
      <section className="space-y-2"><h2 className="text-2xl font-extrabold">{m.sourcesTitle}</h2>
        <ul className="list-disc pl-5">
          <li><a className="underline" href="https://balneabilidade.ima.sc.gov.br/">{m.sourceIma}</a> — <a className="underline" href={ima.source_url}>nº {ima.report_number} ({ima.report_date})</a></li>
          <li><a className="underline" href="https://open-meteo.com/">{m.sourceMeteo}</a></li>
          <li><a className="underline" href="https://open-meteo.com/en/docs/marine-weather-api">Open-Meteo Marine</a></li>
          <li>{m.sourceCoords}</li>
        </ul>
      </section>
      <section className="space-y-3"><h2 className="text-2xl font-extrabold">{m.faqTitle}</h2>
        {m.faq.map(([q, a]) => (<div key={q}><h3 className="font-bold">{q}</h3><p>{a}</p></div>))}
      </section>
    </article>
  );
}
