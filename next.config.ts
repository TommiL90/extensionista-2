import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

const withNextIntl = createNextIntlPlugin("./src/i18n/request.ts");
const isDev = process.env.NODE_ENV !== "production";

// CSP sem nonce: o site é estático (SSG), então os scripts inline do Next exigem 'unsafe-inline'.
// MapLibre: worker servido do próprio domínio (/maplibre/worker.mjs, via blob:); estilo, tiles, glyphs e sprites da CARTO.
// Vercel Analytics/Speed Insights: same-origin (/_vercel/*) em produção; va.vercel-scripts.com no modo debug.
const csp = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline' https://va.vercel-scripts.com" + (isDev ? " 'unsafe-eval'" : ""),
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "font-src 'self' data:",
  "connect-src 'self' https://basemaps.cartocdn.com https://*.basemaps.cartocdn.com https://va.vercel-scripts.com https://vitals.vercel-insights.com" + (isDev ? " ws:" : ""),
  "worker-src 'self' blob:",
  "child-src 'self' blob:",
  "manifest-src 'self'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
  ...(isDev ? [] : ["upgrade-insecure-requests"]),
].join("; ");

const securityHeaders = [
  { key: "Content-Security-Policy", value: csp },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "geolocation=(self), camera=(), microphone=(), payment=(), usb=(), browsing-topics=()" },
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains" },
  { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
];

// Cache Components desativado de propósito: o site é 100% estático (SSG) a partir de JSON versionado.
const nextConfig: NextConfig = {
  poweredByHeader: false,
  images: {
    // AVIF primeiro (≈30–40% menor que WebP); navegadores sem AVIF recebem WebP.
    formats: ["image/avif", "image/webp"],
    // Maior largura de exibição ≈ 680 px (artigo) → 1920 cobre telas 2x; 2048/3840 só geravam o fallback gigante.
    deviceSizes: [640, 750, 828, 1080, 1200, 1920],
    minimumCacheTTL: 2678400,
  },
  turbopack: { rules: { "*.css": { loaders: ["@tailwindcss/turbopack"], as: "*.css" } } },
  async headers() {
    return [
      { source: "/:path*", headers: securityHeaders },
      // Arquivos de public/ sem hash no nome: 1 dia + revalidação em segundo plano (antes max-age=0).
      { source: "/:dir(images|brand|fonts)/:path*", headers: [{ key: "Cache-Control", value: "public, max-age=86400, stale-while-revalidate=2592000" }] },
      { source: "/sw.js", headers: [{ key: "Cache-Control", value: "no-cache, no-store, must-revalidate" }, { key: "Service-Worker-Allowed", value: "/" }] },
    ];
  },
};

export default withNextIntl(nextConfig);
