"use client";
import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import type { PointMiniMapMarker } from "./point-mini-map";
import type { Condition } from "@/lib/types";
import type { WindFlow } from "@/lib/conditions";
import type { Locale, Messages } from "@/messages";
import { IslandMiniMap } from "./island-mini-map";

const PointMiniMap = dynamic(() => import("./point-mini-map").then((m) => m.PointMiniMap), {
  ssr: false,
  loading: () => <div className="aspect-square max-h-72 w-full animate-pulse rounded-2xl border bg-muted" />,
});

export function PointMiniMapSlot(props: {
  point: PointMiniMapMarker;
  siblings: PointMiniMapMarker[];
  windFlow?: WindFlow[];
  locale: Locale;
  labels: {
    openFullMap: string;
    point: string;
    statusShort: Record<Condition, string>;
    ux: Messages["ux"];
    mapToggle: string;
  };
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const load = () => setVisible(true);
    if (!("IntersectionObserver" in window)) {
      timer = setTimeout(load, 0);
      return () => clearTimeout(timer);
    }
    const observer = new IntersectionObserver((entries) => {
      const entry = entries[entries.length - 1];
      // Carrega quando a maior parte do mapa está visível.
      if (entry.isIntersecting && entry.intersectionRatio >= 0.7) {
        observer.disconnect();
        load();
      }
    }, { threshold: [0, 0.7] });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={ref} className="aspect-square max-h-72 w-full">
      {visible ? (
        <PointMiniMap {...props} />
      ) : (
        <button
          type="button"
          onClick={() => setVisible(true)}
          className="flex h-full w-full items-center justify-center gap-3 rounded-2xl border bg-muted p-3 text-sm font-semibold text-foreground"
        >
          <IslandMiniMap
            label={props.point.beach}
            pins={[{ id: props.point.id, lat: props.point.lat, lng: props.point.lng, condition: props.point.condition, primary: true }]}
            className="size-20"
          />
          <span>{props.labels.ux.mapShow}</span>
        </button>
      )}
    </div>
  );
}
