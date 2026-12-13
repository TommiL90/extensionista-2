import { readFile } from "node:fs/promises";
import path from "node:path";
import { ImageResponse } from "next/og";
import { instagramTexts } from "@/server/instagram";
import { ima } from "@/server/data";
import { isLocale, locales, messages } from "@/messages";

export const dynamic = "force-static";
export function generateStaticParams() { return locales.map((locale) => ({ locale })); }

export async function GET(_req: Request, ctx: { params: Promise<{ locale: string }> }) {
  const { locale: l } = await ctx.params;
  const locale = isLocale(l) ? l : "pt";
  const m = messages[locale];
  const { rank, date, collection, own } = instagramTexts(locale);
  const [regular, bold] = await Promise.all([
    readFile(path.join(process.cwd(), "public/fonts/Onest-400.ttf")),
    readFile(path.join(process.cwd(), "public/fonts/Onest-800.ttf")),
  ]);
  return new ImageResponse(
    (
      <div style={{ width: 1080, height: 1350, display: "flex", flexDirection: "column", background: "#FBF8F2", color: "#0E2433", padding: 72, fontFamily: "Onest" }}>
        <div style={{ display: "flex", fontSize: 40, fontWeight: 800, color: "#0A5C7D" }}>QualPraia</div>
        <div style={{ display: "flex", fontSize: 88, fontWeight: 800, marginTop: 24, lineHeight: 1.05 }}>{m.tagline}</div>
        <div style={{ display: "flex", fontSize: 34, marginTop: 16, color: "#4A6170" }}>{"Florianópolis · " + date}</div>
        <div style={{ display: "flex", flexDirection: "column", marginTop: 48, gap: 20 }}>
          {rank.top.map((t, i) => (
            <div key={t.point.point_id} style={{ display: "flex", alignItems: "center", background: "#FFFFFF", borderRadius: 28, padding: "24px 32px", gap: 28 }}>
              <div style={{ display: "flex", width: 84, height: 84, borderRadius: 42, alignItems: "center", justifyContent: "center", fontSize: 44, fontWeight: 800, background: i === 0 ? "#FFC233" : "#0A5C7D", color: i === 0 ? "#2A1B00" : "#FFFFFF" }}>{String(i + 1)}</div>
              <div style={{ display: "flex", flexDirection: "column", flex: 1 }}>
                <div style={{ display: "flex", fontSize: 42, fontWeight: 800 }}>{t.point.beach_name}</div>
                <div style={{ display: "flex", fontSize: 28, color: "#0B5D36" }}>{"✓ " + m.status.PROPRIA + " · " + m.point + " " + t.point.point_id + " · " + m.collection + ": " + own(t.sanitary.collection_date)}</div>
              </div>
              <div style={{ display: "flex", fontSize: 48, fontWeight: 800 }}>{String(t.score?.total ?? "")}</div>
            </div>
          ))}
        </div>
        <div style={{ display: "flex", flexDirection: "column", marginTop: "auto", fontSize: 26, color: "#4A6170", gap: 6 }}>
          <div style={{ display: "flex" }}>{"IMA/SC nº " + ima.report_number + " · " + collection + " · Open-Meteo (CC BY 4.0)"}</div>
          <div style={{ display: "flex" }}>{m.disclaimer}</div>
        </div>
      </div>
    ),
    { width: 1080, height: 1350, fonts: [{ name: "Onest", data: regular, weight: 400 }, { name: "Onest", data: bold, weight: 800 }] },
  );
}
