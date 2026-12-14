import { notFound } from "next/navigation";
import { Directions } from "@/components/directions";
import { FreshnessBar } from "@/components/freshness-bar";
import { JsonLd } from "@/components/json-ld";
import { GustBadge, StatusBadge } from "@/components/status-badge";
import { Link } from "@/i18n/navigation";
import { SITE_URL, formatDate, getRanking, marine, points, traffic, weather, weekday } from "@/server/data";
import { comfortScore, WEIGHTS } from "@/server/score";
import { classifySports } from "@/server/marine";
import { pageMetadata, resolveLocale } from "@/lib/page";
import { htmlLang, locales } from "@/messages";

type P = { params: Promise<{ locale: string; id: string }> };
export const dynamicParams = false;
export function generateStaticParams() { return locales.flatMap((locale) => points.map((p) => ({ locale, id: String(p.point_id) }))); }

function find(id: string) { return getRanking().all.find((r) => String(r.point.point_id) === id); }

export async function generateMetadata({ params }: P) {
  const { id } = await params;
  const { locale, m } = await resolveLocale(params);
  const r = find(id);
  if (!r) return {};
  return pageMetadata(locale, "/pontos/" + id, r.point.beach_name + " (" + m.point + " " + id + ") — " + m.status[r.sanitary.condition] + " | QualPraia", r.point.reference + ". " + m.disclaimer);
}

export default async function PointPage({ params }: P) {
  const { id } = await params;
  const { locale, m } = await resolveLocale(params);
  const lang = htmlLang[locale];
  const rank = getRanking();
  const r = rank.all.find((x) => String(x.point.point_id) === id);
  if (!r) notFound();
  const pos = rank.top.findIndex((t) => t.point.point_id === r.point.point_id);
  const wx = weather.points.find((w) => w.point_id === r.point.point_id);
  const sea = marine.points.find((w) => w.point_id === r.point.point_id)?.days.find((d) => d.date === rank.date);
  const sports = sea && r.day ? classifySports(sea, r.day.wind_mean) : [];
  const corridors = traffic.corridors.filter((c) => c.zones.includes(r.point.zone));
  const url = SITE_URL + "/" + locale + "/pontos/" + id;
  return (
    <article className="space-y-8">
      <JsonLd data={[
        { "@context": "https://schema.org", "@type": "Beach", name: r.point.beach_name + " — " + m.point + " " + id, url, description: m.status[r.sanitary.condition] + " (" + m.collection + ": " + r.sanitary.collection_date + ", IMA/SC). " + r.point.reference, geo: { "@type": "GeoCoordinates", latitude: r.point.latitude, longitude: r.point.longitude }, containedInPlace: { "@type": "City", name: "Florianópolis, SC, BR" } },
        { "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: [{ "@type": "ListItem", position: 1, name: "QualPraia", item: SITE_URL + "/" + locale }, { "@type": "ListItem", position: 2, name: m.allPoints, item: SITE_URL + "/" + locale + "/praias" }, { "@type": "ListItem", position: 3, name: r.point.beach_name, item: url }] },
      ]} />
      <nav aria-label="Breadcrumb" className="text-sm"><Link className="underline" href="/" locale={locale}>QualPraia</Link> / <Link className="underline" href="/praias" locale={locale}>{m.allPoints}</Link> / {r.point.beach_name}</nav>
      <header className="space-y-3">
        <h1 className="text-3xl font-extrabold">{r.point.beach_name} <span className="text-muted-foreground">· {m.point} {id}</span></h1>
        <p><strong>{m.reference}:</strong> {r.point.reference} · {m.zones[r.point.zone]}</p>
        <div className="flex flex-wrap gap-2"><StatusBadge condition={r.sanitary.condition} label={m.status[r.sanitary.condition]} className="text-base" />{r.gustWarning && <GustBadge label={m.gust} />}</div>
        <dl className="grid grid-cols-2 gap-2 sm:max-w-md">
          <dt className="text-muted-foreground">{m.collection}</dt><dd className="font-semibold">{r.sanitary.collection_date ? <time dateTime={r.sanitary.collection_date}>{formatDate(r.sanitary.collection_date, lang)}</time> : m.notAvailable}</dd>
          <dt className="text-muted-foreground">{m.ecoli}</dt><dd className="font-semibold">{r.sanitary.e_coli_raw ?? r.sanitary.e_coli ?? m.notAvailable}</dd>
          {r.score && (<><dt className="text-muted-foreground">{m.score}</dt><dd className="font-display text-xl">{r.score.total}/100{pos >= 0 ? " · #" + (pos + 1) : ""}</dd></>)}
        </dl>
        <FreshnessBar locale={locale} m={m} />
      </header>

      {rank.all.filter((x) => x.point.beach_id === r.point.beach_id && x.point.point_id !== r.point.point_id).length > 0 && (
        <section aria-labelledby="related" className="space-y-2">
          <h2 id="related" className="text-2xl font-extrabold">{m.relatedPoints}</h2>
          <ul className="flex flex-wrap gap-2">
            {rank.all.filter((x) => x.point.beach_id === r.point.beach_id && x.point.point_id !== r.point.point_id).map((x) => (
              <li key={x.point.point_id}><Link className="inline-flex items-center gap-2 rounded-full border px-3 py-1.5 font-semibold underline" href={"/pontos/" + x.point.point_id} locale={locale}>{m.point} {x.point.point_id} · {m.status[x.sanitary.condition]}</Link></li>
            ))}
          </ul>
        </section>
      )}

      <section aria-labelledby="why" className="space-y-2">
        <h2 id="why" className="text-2xl font-extrabold">{m.why}</h2>
        {r.score ? (
          <table className="w-full max-w-lg text-sm">
            <thead><tr className="text-left"><th className="py-1">Critério</th><th>%</th><th>0–100</th></tr></thead>
            <tbody>
              {(Object.keys(WEIGHTS) as (keyof typeof WEIGHTS)[]).map((k) => (<tr key={k} className="border-t"><td className="py-1.5">{m.weights[k]}</td><td>{Math.round(WEIGHTS[k] * 100)}</td><td className="font-semibold">{r.score![k]}</td></tr>))}
            </tbody>
          </table>
        ) : (<p>{m.whyNotRanked}</p>)}
      </section>

      {sea && (
        <section aria-labelledby="sea" className="space-y-2">
          <h2 id="sea" className="text-2xl font-extrabold">{m.seaSports}</h2>
          <dl className="grid grid-cols-2 gap-2 sm:max-w-lg">
            <dt className="text-muted-foreground">{m.waves}</dt><dd className="font-semibold">{sea.wave_max} m · {sea.wave_period_max} s</dd>
            <dt className="text-muted-foreground">{m.swell}</dt><dd className="font-semibold">{sea.swell_max} m · {sea.swell_dir}°</dd>
            {sea.sea_temp != null && (<><dt className="text-muted-foreground">{m.seaTemp}</dt><dd className="font-semibold">{sea.sea_temp}°C</dd></>)}
            <dt className="text-muted-foreground">{m.tideHigh}</dt><dd className="font-semibold">{sea.tide_high.map((t) => t.time + " (" + t.height + " m)").join(" · ") || m.notAvailable}</dd>
            <dt className="text-muted-foreground">{m.tideLow}</dt><dd className="font-semibold">{sea.tide_low.map((t) => t.time + " (" + t.height + " m)").join(" · ") || m.notAvailable}</dd>
          </dl>
          {sports.length ? (
            <ul className="flex flex-wrap gap-2">{sports.map((k) => <li key={k} className="rounded-full bg-secondary px-3 py-1.5 font-semibold text-secondary-foreground">{m.sports[k]}</li>)}</ul>
          ) : (<p className="text-sm text-muted-foreground">{m.sportsNone}</p>)}
          <p className="text-sm text-muted-foreground">{m.tideNote}</p>
        </section>
      )}

      <section aria-labelledby="fc" className="space-y-2">
        <h2 id="fc" className="text-2xl font-extrabold">{m.forecast}</h2>
        <div className="overflow-x-auto">
          <table className="min-w-[560px] text-sm">
            <thead><tr className="text-left"><th className="p-2"></th><th className="p-2">{m.wind}</th><th className="p-2">{m.gusts}</th><th className="p-2">{m.rain}</th><th className="p-2">{m.temp}</th><th className="p-2">{m.clouds}</th><th className="p-2">{m.uv}</th>{r.sanitary.condition === "PROPRIA" && <th className="p-2">{m.score}</th>}</tr></thead>
            <tbody>
              {wx?.days.map((d) => (<tr key={d.date} className="border-t"><th className="p-2 text-left"><time dateTime={d.date}>{weekday(d.date, lang)}</time></th><td className="p-2">{Math.round(d.wind_mean)} km/h</td><td className="p-2">{Math.round(d.gust_max)} km/h</td><td className="p-2">{d.precip_sum} mm · {d.precip_prob_max}%</td><td className="p-2">{Math.round(d.apparent_mean)}°C</td><td className="p-2">{d.cloud_mean}%</td><td className="p-2">{d.uv_max}</td>{r.sanitary.condition === "PROPRIA" && <td className="p-2 font-semibold">{comfortScore(d, r.sanitary.e_coli, r.sanitary.history.map((h) => h.e_coli)).total}</td>}</tr>))}
            </tbody>
          </table>
        </div>
        <p className="text-sm text-muted-foreground">{m.grid} ({wx?.grid_latitude}, {wx?.grid_longitude})</p>
      </section>

      <section aria-labelledby="go" className="space-y-3">
        <h2 id="go" className="text-2xl font-extrabold">{m.directions}</h2>
        <Directions lat={r.point.latitude} lng={r.point.longitude} labels={{ waze: m.openWaze, gmaps: m.openGmaps, useLocation: m.useLocation, note: m.locationNote, ok: m.locationOk }} />
        {corridors.length > 0 && (
          <div className="rounded-xl border border-warning-border bg-warning p-3 text-warning-foreground">
            <h3 className="font-bold">{m.trafficTitle}</h3>
            <ul className="text-sm">{corridors.map((c) => (<li key={c.id}>{c.name}: {c.peaks.map((p) => p.hours).join(" / ")}</li>))}</ul>
            <p className="text-sm">{m.trafficNote}</p>
          </div>
        )}
      </section>

      {r.sanitary.history.length > 0 && (
        <section aria-labelledby="hist" className="space-y-2">
          <h2 id="hist" className="text-2xl font-extrabold">{m.history}</h2>
          <table className="text-sm"><tbody>{r.sanitary.history.map((h) => (<tr key={h.date} className="border-t"><td className="p-2"><time dateTime={h.date}>{formatDate(h.date, lang)}</time></td><td className="p-2">{h.condition}</td><td className="p-2">E. coli: {h.e_coli_raw ?? h.e_coli ?? m.notAvailable}</td></tr>))}</tbody></table>
        </section>
      )}
    </article>
  );
}
