import { socialFonts } from "@/server/social-image";
import { isStorm } from "@/server/storm";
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
  return new ImageResponse(
    (
      <div style={{ width: 1080, height: 1350, display: "flex", flexDirection: "column", background: "#FBF8F2", color: "#0E2433", padding: 58, fontFamily: "Onest" }}>
        <div style={{ display: "flex", fontSize: 40, fontWeight: 800, color: "#0A5C7D" }}>QualPraia</div>
        <div style={{ display: "flex", fontSize: 68, fontWeight: 800, marginTop: 10, lineHeight: 1.15, flexShrink: 0 }}>{m.tagline}</div>
        <div style={{ display: "flex", fontSize: 32, marginTop: 10, color: "#4A6170" }}>{"Florianópolis · " + date + " · " + m.score + " /100"}</div>
        <div style={{ display: "flex", flexDirection: "column", marginTop: 32, gap: 14, flexShrink: 0 }}>
          {rank.top.map((t, i) => (
            <div key={t.point.point_id} style={{ display: "flex", alignItems: "center", background: "#FFFFFF", borderRadius: 28, height: 150, padding: "12px 26px", gap: 22 }}>
              <div style={{ display: "flex", width: 84, height: 84, borderRadius: 42, alignItems: "center", justifyContent: "center", fontSize: 44, fontWeight: 800, background: i === 0 ? "#FFC233" : "#0A5C7D", color: i === 0 ? "#2A1B00" : "#FFFFFF" }}>{String(i + 1)}</div>
              <div style={{ display: "flex", flexDirection: "column", flex: 1 }}>
                <div style={{ display: "flex", fontSize: t.point.beach_name.length > 28 ? 30 : 38, fontWeight: 800 }}>{t.point.beach_name}</div>
                <div style={{ display: "flex", fontSize: 25, color: "#0B5D36" }}>{"✓ " + m.statusShort.PROPRIA + " · " + m.point + " " + t.point.point_id + " · " + m.collection + ": " + own(t.sanitary.collection_date)}</div>
                {t.day && isStorm(t.day.weather_code) && (
                  <div style={{ display: "flex", fontSize: 24, fontWeight: 800, color: "#852716" }}>{"! " + m.ranking.storm}</div>
                )}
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
    { width: 1080, height: 1350, fonts: await socialFonts() },
  );
}
