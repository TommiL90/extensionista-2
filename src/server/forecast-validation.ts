import "server-only";
import { z } from "zod";

type Hourly = { time: string[] };

const series = (min: number, max: number) => z.array(z.number().min(min).max(max).nullable());

function check<T extends Hourly>(h: T, fields: Record<string, ReturnType<typeof series>>, label: string) {
  const parsed = z.object(fields).parse(h);
  for (const k of Object.keys(fields)) {
    if (parsed[k].length !== h.time.length) throw new Error(label + ": tamanho diferente em " + k);
  }
}

export function validateWeather<T extends Hourly>(h: T): void {
  check(h, {
    temperature_2m: series(-50, 60),
    apparent_temperature: series(-60, 70),
    wind_speed_10m: series(0, 400),
    wind_direction_10m: series(0, 360),
    wind_gusts_10m: series(0, 500),
  }, "Open-Meteo");

  // Cada dia precisa de ao menos um valor entre 9h e 17h para cada variável usada na nota.
  // A direção do vento pode faltar: nesse caso a nota considera apenas a força.
  const extra = {
    precipitation: series(0, 1000),
    precipitation_probability: series(0, 100),
    cloud_cover: series(0, 100),
    uv_index: series(0, 100),
  };
  check(h, extra, "Open-Meteo");
  const days = new Map<string, number[]>();
  h.time.forEach((t, i) => {
    const d = t.slice(0, 10);
    const list = days.get(d) ?? [];
    const hr = Number(t.slice(11, 13));
    if (hr >= 9 && hr <= 17) list.push(i);
    days.set(d, list);
  });
  if (!days.size) throw new Error("Open-Meteo: previsão vazia");
  const data = h as unknown as Record<string, (number | null)[]>;
  for (const [d, idx] of days) {
    for (const k of ["temperature_2m", "apparent_temperature", "wind_speed_10m", "wind_gusts_10m", ...Object.keys(extra)]) {
      if (!idx.some((i) => data[k][i] != null)) throw new Error("Open-Meteo: sem dados de " + k + " em " + d + " entre 9h e 17h");
    }
  }
}

export function validateMarine<T extends Hourly>(h: T): void {
  check(h, {
    wave_height: series(0, 30),
    wave_period: series(0, 40),
  }, "Open-Meteo Marine");
}

/** Média circular ponderada pela velocidade: 350° e 10° resultam em 0°, não 180°. */
export function circularWind(directions: (number | null)[], speeds: (number | null)[]): number | null {
  let x = 0, y = 0, count = 0;
  directions.forEach((d, i) => {
    if (d == null) return;
    const speed = speeds[i];
    const w = speed != null && speed > 0 ? speed : 0.001;
    const a = (d * Math.PI) / 180;
    x += Math.sin(a) * w;
    y += Math.cos(a) * w;
    count++;
  });
  if (!count || Math.hypot(x, y) < 1e-9) return null;
  return Math.round(((Math.atan2(x, y) * 180) / Math.PI + 360) % 360) % 360;
}
