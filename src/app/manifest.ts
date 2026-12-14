import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "QualPraia — Qual praia hoje?", short_name: "QualPraia", description: "Top 5 de praias próprias para banho em Florianópolis, com previsão do tempo.",
    start_url: "/", display: "standalone", background_color: "#FBF8F2", theme_color: "#0A5C7D", lang: "pt-BR",
    icons: [{ src: "/brand/icon-192.png", sizes: "192x192", type: "image/png" }, { src: "/brand/icon-512.png", sizes: "512x512", type: "image/png" }, { src: "/brand/icon-512-maskable.png", sizes: "512x512", type: "image/png", purpose: "maskable" }, { src: "/brand/logo-icon.svg", sizes: "any", type: "image/svg+xml" }],
  };
}
