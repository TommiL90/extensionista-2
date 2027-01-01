import { ImageResponse } from "next/og";
import { htmlLang, isLocale, messages } from "@/messages";
import { formatDate, ima, points } from "@/server/data";
import { socialFonts } from "@/server/social-image";

const statusStyle = {
  PROPRIA: { background: "#DDF5E8", color: "#0B5D36", symbol: "✓" },
  IMPROPRIA: { background: "#FFE4DB", color: "#852716", symbol: "×" },
  SUSPENSO: { background: "#FFF0C7", color: "#603D08", symbol: "!" },
};

export async function GET(_req: Request, ctx: { params: Promise<{ locale: string; id: string }> }) {
  const { locale, id } = await ctx.params;
  const point = points.find((p) => String(p.point_id) === id);
  const sample = ima.entries.find((s) => String(s.point_id) === id);
  if (!isLocale(locale) || !point || !sample) return new Response(null, { status: 404 });

  const m = messages[locale];
  const { background, color, symbol } = statusStyle[sample.condition];
  const date = sample.collection_date ? formatDate(sample.collection_date, htmlLang[locale]) : m.notAvailable;
  return new ImageResponse(
    <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-start", width: "100%", height: "100%", padding: 64, background: "#FBF8F2", color: "#0E2433", fontFamily: "Onest" }}>
      <div style={{ display: "flex", color: "#0A5C7D", fontSize: 36, fontWeight: 800 }}>
        {"QualPraia · Florianópolis · " + m.point + " " + id}
      </div>
      <div style={{ display: "flex", marginTop: 28, fontSize: point.beach_name.length > 26 ? 52 : 68, fontWeight: 800 }}>
        {point.beach_name}
      </div>
      <div style={{ display: "flex", marginTop: 26, padding: "12px 28px", borderRadius: 60, background, color, fontSize: 48, fontWeight: 800 }}>
        {symbol + "  " + m.status[sample.condition]}
      </div>
      <div style={{ display: "flex", marginTop: 24, fontSize: 36 }}>{"IMA/SC · " + m.collection + " · " + date}</div>
      <div style={{ display: "flex", marginTop: "auto", fontSize: 28, color: "#4A6170" }}>{m.disclaimer}</div>
    </div>,
    { width: 1200, height: 630, fonts: await socialFonts() },
  );
}
