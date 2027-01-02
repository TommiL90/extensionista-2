/**
 * Pipeline de dados QualPraia (sem IA). Uso: bun run data:refresh [-- --only=weather|ima]
 * 1) IMA/SC: relatório PDF mais recente (condição + data) + payload JSON do mapa oficial (coordenadas)
 *    + análises por ponto (E. coli das últimas 5 coletas).
 * 2) Open-Meteo: previsão horária nas coordenadas de cada ponto, agregada por dia (9h–17h).
 * Fail-closed: se algo falhar, mantém o último snapshot válido e registra o erro em data/status.json.
 */
import { createHash } from "node:crypto";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { extractText, getDocumentProxy } from "unpdf";
import { z } from "zod";
import { parseEcoliResult, parseImaReportText } from "../src/server/ima-parser";
import { slugify, zoneForBeach } from "../src/server/zones";
import { isStorm } from "../src/server/storm";
import { tideExtremes } from "../src/server/marine";
import { circularWind, validateMarine, validateWeather } from "../src/server/forecast-validation";
import type { DayMarine, DayWeather, ImaSnapshot, MarineSnapshot, PipelineStatus, Point, PointMarine, PointWeather, SanitaryEntry, WeatherSnapshot } from "../src/lib/types";

const IMA = "https://balneabilidade.ima.sc.gov.br/";
const DATA = new URL("../data/", import.meta.url);
const read = <T>(f: string, fb: T): T => (existsSync(new URL(f, DATA)) ? JSON.parse(readFileSync(new URL(f, DATA), "utf8")) : fb);
const write = (f: string, v: unknown) => writeFileSync(new URL(f, DATA), JSON.stringify(v, null, 2) + "\n");
const log = (...a: unknown[]) => console.log("[pipeline]", ...a);
const now = new Date().toISOString();
const only = process.argv.find((a) => a.startsWith("--only="))?.split("=")[1];

const TIMEOUT_MS = 30_000;
const MAX_PDF_BYTES = 20 * 1024 * 1024;
/** fetch com timeout: um endpoint travado não pode segurar o workflow. */
const fetchT = (url: string, init: RequestInit = {}) => fetch(url, { ...init, signal: AbortSignal.timeout(TIMEOUT_MS) });

// Endpoints do IMA não são documentados: validar o formato antes de usar (fail-closed se mudar).
const str = z.string().max(500);
const ListaSchema = z.array(z.object({ NUMERO: z.coerce.string(), DATA_RELATORIO: z.string().regex(/^\d{4}-\d{2}-\d{2}$/) }).passthrough()).min(1);
const MapaSchema = z.array(z.object({ CODIGO: z.coerce.string().regex(/^[\w-]{1,64}$/), MUNICIPIO: str, PONTO_NOME: str, BALNEARIO: str, LOCALIZACAO: str, LATITUDE: z.coerce.string(), LONGITUDE: z.coerce.string() }).passthrough());
const AnaliseSchema = z.array(z.object({ DATA: z.string().regex(/^\d{2}\/\d{2}\/\d{4}$/), CONDICAO: str, CHUVA: str.nullish().transform((v) => v ?? ""), RESULTADO: z.coerce.string().max(100) }).passthrough());
const OpenMeteoSchema = z.object({ latitude: z.number(), longitude: z.number(), hourly: z.object({ time: z.array(z.string()) }).catchall(z.array(z.number().nullable())) });
const OpenMeteoBatch = z.union([z.array(OpenMeteoSchema), OpenMeteoSchema]);

async function post<T>(path: string, schema: z.ZodType<T>, body: Record<string, string> = {}): Promise<T> {
  const r = await fetchT(IMA + path, { method: "POST", body: new URLSearchParams(body) });
  if (!r.ok) throw new Error(path + " HTTP " + r.status);
  return schema.parse(await r.json());
}

async function refreshIma(): Promise<void> {
  const listaRes = await fetchT(IMA + "relatorio/lista");
  if (!listaRes.ok) throw new Error("relatorio/lista HTTP " + listaRes.status);
  const lista = ListaSchema.parse(await listaRes.json());
  const latest = lista.map((l) => l.DATA_RELATORIO).sort().at(-1);
  if (!latest) throw new Error("Lista de relatórios vazia");
  const pdfUrl = IMA + "relatorio/downloadPDF/" + latest;
  const pdfRes = await fetchT(pdfUrl);
  if (!pdfRes.ok) throw new Error("PDF HTTP " + pdfRes.status);
  const buf = new Uint8Array(await pdfRes.arrayBuffer());
  if (buf.byteLength > MAX_PDF_BYTES || !/^%PDF-/.test(new TextDecoder().decode(buf.slice(0, 5)))) throw new Error("PDF inválido ou grande demais");
  const { text } = await extractText(await getDocumentProxy(buf), { mergePages: true });
  const report = parseImaReportText(text);
  log("relatório", report.report_number, report.report_date, report.points.length, "pontos");

  const mapa = (await post("relatorio/mapa", MapaSchema)).filter((m) => /^Florian/i.test(m.MUNICIPIO));
  const byNumber = new Map(mapa.map((m) => [Number(m.PONTO_NOME.replace(/\D/g, "")), m]));
  const wanted = [...report.points.map((p) => p.point_number), ...report.suspended];
  const missing = wanted.filter((n) => !byNumber.has(n));
  if (missing.length) throw new Error("Pontos do PDF sem marcador no mapa: " + missing.join(","));

  const points: Point[] = [];
  const entries: SanitaryEntry[] = [];
  for (const n of wanted.sort((a, b) => a - b)) {
    const m = byNumber.get(n)!;
    const lat = Number(m.LATITUDE), lon = Number(m.LONGITUDE);
    if (!(lat < -27.35 && lat > -27.85 && lon < -48.35 && lon > -48.65)) throw new Error("Ponto " + n + " fora de Florianópolis");
    const beachName = m.BALNEARIO.trim().replace(/\s+/g, " ");
    const reference = m.LOCALIZACAO.trim().replace(/\s+/g, " ");
    points.push({
      point_id: n, beach_id: slugify(beachName), beach_name: beachName, reference,
      municipality: "Florianópolis", zone: zoneForBeach(beachName), latitude: lat, longitude: lon,
      coord_source: "ima_map_payload", coord_precision_m: null, coord_reviewed_at: now.slice(0, 10),
      coord_notes: "Lida do payload JSON do mapa público do IMA (relatorio/mapa). Não é coordenada oficial publicada no PDF.",
    });
    const parsed = report.points.find((p) => p.point_number === n);
    let history: SanitaryEntry["history"] = [];
    try {
      const a = await post("relatorio/analisesPonto", AnaliseSchema, { codigo: m.CODIGO });
      history = a.slice(0, 5).map((x) => ({
        date: x.DATA.split("/").reverse().join("-"), ...parseEcoliResult(x.RESULTADO),
        condition: x.CONDICAO, rain: x.CHUVA || null,
      }));
    } catch (e) { log("sem análises para ponto", n, String(e)); }
    const last = history.find((h) => h.date === parsed?.collection_date);
    entries.push({
      point_id: n, condition: parsed ? parsed.condition : "SUSPENSO",
      collection_date: parsed?.collection_date ?? null, e_coli: last?.e_coli ?? null, e_coli_raw: last?.e_coli_raw ?? null, history,
    });
  }
  const hash = createHash("sha256").update(JSON.stringify(entries)).digest("hex").slice(0, 16);
  const snap: ImaSnapshot = { report_number: report.report_number, report_date: report.report_date, source_url: pdfUrl, fetched_at: now, hash, entries };
  write("points.json", points);
  write("ima-snapshot.json", snap);
  log("IMA ok", points.length, "pontos, hash", hash);
}

type OpenMeteoResponse = { latitude: number; longitude: number; hourly: Record<string, (number | null)[]> & { time: string[] } };
const HOURLY = ["temperature_2m", "apparent_temperature", "wind_speed_10m", "wind_direction_10m", "wind_gusts_10m", "precipitation", "precipitation_probability", "cloud_cover", "uv_index", "weather_code"];

async function refreshWeather(): Promise<void> {
  const points = read<Point[]>("points.json", []);
  if (!points.length) throw new Error("data/points.json vazio");
  const out: PointWeather[] = [];
  for (let i = 0; i < points.length; i += 43) {
    const batch = points.slice(i, i + 43);
    const url = "https://api.open-meteo.com/v1/forecast?" + new URLSearchParams({
      latitude: batch.map((p) => p.latitude).join(","), longitude: batch.map((p) => p.longitude).join(","),
      hourly: HOURLY.join(","), timezone: "America/Sao_Paulo", forecast_days: "6", cell_selection: "sea", wind_speed_unit: "kmh",
    });
    const r = await fetchT(url);
    if (!r.ok) throw new Error("Open-Meteo HTTP " + r.status + " " + (await r.text()).slice(0, 200));
    const json: OpenMeteoResponse | OpenMeteoResponse[] = OpenMeteoBatch.parse(await r.json());
    const arr: OpenMeteoResponse[] = Array.isArray(json) ? json : [json];
    if (arr.length !== batch.length) throw new Error("Open-Meteo devolveu " + arr.length + " de " + batch.length);
    arr.forEach((res, k) => { validateWeather(res.hourly); out.push({ point_id: batch[k].point_id, grid_latitude: res.latitude, grid_longitude: res.longitude, days: aggregate(res.hourly) }); });
  }
  const snap: WeatherSnapshot = { fetched_at: now, cell_selection: "sea", model_note: "Open-Meteo best_match; grade de ~9–11 km; agregação 9h–17h (America/Sao_Paulo).", points: out };
  write("weather.json", snap);
  log("clima ok", out.length, "pontos; células distintas:", new Set(out.map((o) => o.grid_latitude + "," + o.grid_longitude)).size);
}


const MARINE_HOURLY = ["wave_height", "wave_period", "swell_wave_height", "swell_wave_direction", "sea_surface_temperature", "sea_level_height_msl"];

/** Mar (Open-Meteo Marine): ondas, swell, temperatura do mar e maré modelada por ponto. */
async function refreshMarine(): Promise<void> {
  const points = read<Point[]>("points.json", []);
  if (!points.length) throw new Error("data/points.json vazio");
  const out: PointMarine[] = [];
  for (let i = 0; i < points.length; i += 43) {
    const batch = points.slice(i, i + 43);
    const url = "https://marine-api.open-meteo.com/v1/marine?" + new URLSearchParams({
      latitude: batch.map((p) => p.latitude).join(","), longitude: batch.map((p) => p.longitude).join(","),
      hourly: MARINE_HOURLY.join(","), timezone: "America/Sao_Paulo", forecast_days: "6", cell_selection: "sea",
    });
    const r = await fetchT(url);
    if (!r.ok) throw new Error("Open-Meteo Marine HTTP " + r.status + " " + (await r.text()).slice(0, 200));
    const json: OpenMeteoResponse | OpenMeteoResponse[] = OpenMeteoBatch.parse(await r.json());
    const arr: OpenMeteoResponse[] = Array.isArray(json) ? json : [json];
    if (arr.length !== batch.length) throw new Error("Marine devolveu " + arr.length + " de " + batch.length);
    arr.forEach((res, k) => { validateMarine(res.hourly); out.push({ point_id: batch[k].point_id, grid_latitude: res.latitude, grid_longitude: res.longitude, days: aggregateMarine(res.hourly) }); });
  }
  if (!out.some((p) => p.days.some((d) => d.wave_available))) throw new Error("Open-Meteo Marine sem alturas de onda");
  const snap: MarineSnapshot = { fetched_at: now, model_note: "Open-Meteo Marine; ondas/swell/temperatura do mar e nível do mar com maré (modelo ~8 km, referência, não é tábua oficial da Marinha).", points: out };
  write("marine.json", snap);
  log("mar ok", out.length, "pontos");
}

function aggregateMarine(h: Record<string, (number | null)[]> & { time: string[] }): DayMarine[] {
  const days = new Map<string, number[]>();
  h.time.forEach((t, i) => { const d = t.slice(0, 10); days.set(d, [...(days.get(d) ?? []), i]); });
  const v = (k: string, idx: number[]) => idx.map((i) => h[k][i]).filter((x): x is number => x != null);
  return [...days.entries()].map(([date, idx]) => {
    const dayIdx = idx.filter((i) => { const hr = Number(h.time[i].slice(11, 13)); return hr >= 6 && hr <= 19; });
    const sst = v("sea_surface_temperature", dayIdx);
    const tides = tideExtremes(idx.map((i) => h.time[i]), idx.map((i) => h.sea_level_height_msl[i]));
    return {
      date,
      wave_max: r1(Math.max(0, ...v("wave_height", dayIdx))),
      wave_available: v("wave_height", dayIdx).length > 0,
      wave_period_max: r1(Math.max(0, ...v("wave_period", dayIdx))),
      swell_max: r1(Math.max(0, ...v("swell_wave_height", dayIdx))),
      swell_dir: circularWind(dayIdx.map((i) => h.swell_wave_direction[i]), dayIdx.map((i) => h.swell_wave_height[i])),
      sea_temp: sst.length ? r1(mean(sst)) : null,
      tide_high: tides.high, tide_low: tides.low,
    };
  });
}

const mean = (a: number[]) => (a.length ? a.reduce((s, v) => s + v, 0) / a.length : 0);
const r1 = (n: number) => Math.round(n * 10) / 10;
const requiredMax = (a: number[]) => {
  if (!a.length) throw new Error("Open-Meteo: previsão incompleta");
  return Math.max(...a);
};
function aggregate(h: Record<string, (number | null)[]> & { time: string[] }): DayWeather[] {
  const days = new Map<string, number[]>();
  h.time.forEach((t, i) => { const hr = Number(t.slice(11, 13)); if (hr >= 9 && hr <= 17) { const d = t.slice(0, 10); days.set(d, [...(days.get(d) ?? []), i]); } });
  const v = (k: string, idx: number[]) => idx.map((i) => h[k][i]).filter((x): x is number => x != null);
  return [...days.entries()].map(([date, idx]) => {
    const codes = v("weather_code", idx);
    const stormHours = idx.filter((i) => isStorm(h.weather_code[i])).map((i) => h.time[i].slice(11, 16));
    const windDir = circularWind(idx.map((i) => h.wind_direction_10m[i]), idx.map((i) => h.wind_speed_10m[i]));
    return {
      ...(stormHours.length ? { storm_hours: stormHours } : {}),
      date, temp_max: r1(requiredMax(v("temperature_2m", idx))), apparent_mean: r1(mean(v("apparent_temperature", idx))),
      wind_mean: r1(mean(v("wind_speed_10m", idx))), wind_dir: windDir ?? 0, wind_dir_available: windDir != null,
      gust_max: r1(requiredMax(v("wind_gusts_10m", idx))), precip_sum: r1(v("precipitation", idx).reduce((s, x) => s + x, 0)),
      precip_prob_max: Math.max(0, ...v("precipitation_probability", idx)), cloud_mean: Math.round(mean(v("cloud_cover", idx))),
      uv_max: r1(Math.max(0, ...v("uv_index", idx))), weather_code: codes.length ? Math.max(...codes) : 0,
    };
  });
}

const status = read<PipelineStatus>("status.json", {
  ima: { ok: false, last_attempt_at: now, last_success_at: null, error: null },
  weather: { ok: false, last_attempt_at: now, last_success_at: null, error: null },
});
status.marine ??= { ok: false, last_attempt_at: now, last_success_at: null, error: null };
for (const [key, fn] of [["ima", refreshIma], ["weather", refreshWeather], ["marine", refreshMarine]] as const) {
  if (only && only !== key) continue;
  status[key]!.last_attempt_at = now;
  try { await fn(); Object.assign(status[key]!, { ok: true, last_success_at: now, error: null }); }
  catch (e) { log("FALHA", key, String(e)); Object.assign(status[key]!, { ok: false, error: String(e) }); process.exitCode = 0; }
}
write("status.json", status);
