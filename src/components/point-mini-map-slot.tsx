"use client";
import dynamic from "next/dynamic";
import type { PointMiniMapMarker } from "./point-mini-map";
import type { Condition } from "@/lib/types";
import type { Locale } from "@/messages";

const PointMiniMap = dynamic(() => import("./point-mini-map").then((m) => m.PointMiniMap), {
  ssr: false,
  loading: () => <div className="aspect-square max-h-72 w-full animate-pulse rounded-2xl border bg-muted" />,
});

export function PointMiniMapSlot(props: {
  point: PointMiniMapMarker;
  siblings: PointMiniMapMarker[];
  locale: Locale;
  labels: {
    openFullMap: string;
    point: string;
    statusShort: Record<Condition, string>;
  };
}) {
  return <PointMiniMap {...props} />;
}
