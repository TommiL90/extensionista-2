"use client";
import { ArrowRight, LocateFixed, Navigation } from "lucide-react";
import { useState } from "react";
import { Link } from "@/i18n/navigation";
import { gmapsUrl, wazeUrl } from "@/lib/links";
import type { Locale } from "@/messages";

export function PointStickyBar({
  lat,
  lng,
  isSuitable,
  rescuePointId,
  locale,
  labels,
}: {
  lat: number;
  lng: number;
  isSuitable: boolean;
  rescuePointId: number | null;
  locale: Locale;
  labels: {
    waze: string;
    gmaps: string;
    useLocation: string;
    rescueCta: string;
    routesAnyway: string;
  };
}) {
  const [origin, setOrigin] = useState<{ lat: number; lng: number } | undefined>(() => {
    if (typeof window === "undefined") return undefined;
    const s = sessionStorage.getItem("qp-origin");
    return s ? JSON.parse(s) : undefined;
  });

  const handleLocate = () => {
    navigator.geolocation?.getCurrentPosition((pos) => {
      const o = { lat: Number(pos.coords.latitude.toFixed(4)), lng: Number(pos.coords.longitude.toFixed(4)) };
      sessionStorage.setItem("qp-origin", JSON.stringify(o));
      setOrigin(o);
    });
  };

  return (
    <div className="fixed inset-x-0 bottom-0 z-40 border-t bg-card/95 px-4 py-2.5 pb-[calc(0.625rem+env(safe-area-inset-bottom))] backdrop-blur-md lg:hidden">
      <div className="mx-auto flex max-w-md items-center gap-2">
        {!isSuitable && rescuePointId != null ? (
          <>
            <Link
              href={"/pontos/" + rescuePointId}
              locale={locale}
              className="inline-flex min-h-12 flex-1 items-center justify-center gap-1.5 rounded-xl bg-primary px-4 text-sm font-bold text-primary-foreground tap-press"
            >
              <span>{labels.rescueCta}</span>
              <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
            <a
              href={gmapsUrl(lat, lng, origin)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-12 items-center justify-center rounded-xl bg-surface-inset px-3.5 text-xs font-semibold text-foreground tap-press"
            >
              {labels.routesAnyway}
            </a>
          </>
        ) : (
          <>
            <a
              href={wazeUrl(lat, lng)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-12 flex-1 items-center justify-center gap-1.5 rounded-xl bg-primary px-3 text-sm font-bold text-primary-foreground tap-press"
            >
              <Navigation className="size-4" aria-hidden="true" />
              Waze
            </a>
            <a
              href={gmapsUrl(lat, lng, origin)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-12 flex-1 items-center justify-center gap-1.5 rounded-xl bg-secondary px-3 text-sm font-bold text-secondary-foreground tap-press"
            >
              <Navigation className="size-4" aria-hidden="true" />
              Maps
            </a>
            <button
              type="button"
              onClick={handleLocate}
              aria-label={labels.useLocation}
              className={
                "inline-flex size-12 shrink-0 items-center justify-center rounded-xl border tap-press " +
                (origin ? "border-primary bg-secondary text-primary" : "border-border bg-card text-foreground")
              }
            >
              <LocateFixed className="size-4" aria-hidden="true" />
            </button>
          </>
        )}
      </div>
    </div>
  );
}
