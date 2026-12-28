"use client";
import { Locate, Loader2, Minus, Plus, TriangleAlert } from "lucide-react";
import { Component, useEffect, useState, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { useMap } from "@/components/ui/map";
import type { Coords } from "@/lib/geo";
import type { Messages } from "@/messages";

export type UxLabels = Messages["ux"];

export function mapLibreLocale(ux: UxLabels): Record<string, string> {
  return {
    "Map.Title": ux.mapTitle,
    "Marker.Title": ux.mapMarker,
    "NavigationControl.ZoomIn": ux.mapZoomIn,
    "NavigationControl.ZoomOut": ux.mapZoomOut,
    "AttributionControl.ToggleAttribution": ux.mapAttribution,
    "GeolocateControl.FindMyLocation": ux.mapLocate,
    "GeolocateControl.LocationNotAvailable": ux.locationDenied,
    "Popup.Close": ux.close,
    "CooperativeGesturesHandler.WindowsHelpText": ux.mapCtrl,
    "CooperativeGesturesHandler.MacHelpText": ux.mapCmd,
    "CooperativeGesturesHandler.MobileHelpText": ux.mapTouch,
  };
}

const controlClass = "size-11 rounded-none first:rounded-t-md last:rounded-b-md focus-visible:ring-inset";

export function LocalizedMapControls({
  ux,
  onLocate,
}: {
  ux: UxLabels;
  onLocate?: (coords: Coords) => void;
}) {
  const { map } = useMap();
  const [waiting, setWaiting] = useState(false);
  const [error, setError] = useState(false);

  const locate = () => {
    if (!("geolocation" in navigator)) {
      setError(true);
      return;
    }
    setWaiting(true);
    setError(false);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const c = { lat: pos.coords.latitude, lng: pos.coords.longitude };
        setWaiting(false);
        map?.flyTo({ center: [c.lng, c.lat], zoom: 12, duration: 1000 });
        onLocate?.(c);
      },
      () => {
        setWaiting(false);
        setError(true);
      },
      { timeout: 10000, maximumAge: 60000 },
    );
  };

  return (
    <>
      <div className="absolute right-2 top-2 z-10 flex flex-col gap-1.5">
        <div className="flex flex-col overflow-hidden rounded-md border border-border bg-background shadow-sm [&>button:not(:last-child)]:border-b [&>button:not(:last-child)]:border-border">
          <Button type="button" variant="ghost" size="icon" className={controlClass} aria-label={ux.mapZoomIn} onClick={() => map?.zoomTo(map.getZoom() + 1, { duration: 300 })}>
            <Plus aria-hidden="true" />
          </Button>
          <Button type="button" variant="ghost" size="icon" className={controlClass} aria-label={ux.mapZoomOut} onClick={() => map?.zoomTo(map.getZoom() - 1, { duration: 300 })}>
            <Minus aria-hidden="true" />
          </Button>
        </div>
        {onLocate && (
          <Button type="button" variant="outline" size="icon" className="size-11 bg-background shadow-sm" aria-label={ux.mapLocate} disabled={waiting} onClick={locate}>
            {waiting ? <Loader2 className="animate-spin" aria-hidden="true" /> : <Locate aria-hidden="true" />}
          </Button>
        )}
      </div>
      {error && (
        <p role="status" className="absolute inset-x-2 top-36 z-30 rounded-xl border bg-card p-2 text-xs font-semibold text-foreground shadow">
          {ux.locationDenied}
        </p>
      )}
    </>
  );
}

function MapMessage({ ux, action, onRetry }: { ux: UxLabels; action?: ReactNode; onRetry: () => void }) {
  return (
    <div role="status" className="absolute inset-x-2 top-12 z-30 flex flex-col gap-2 rounded-xl border bg-card p-3 text-sm text-foreground shadow sm:right-16">
      <p className="flex items-start gap-2">
        <TriangleAlert className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
        <span>{ux.mapError}</span>
      </p>
      <div className="flex flex-wrap gap-2">
        <Button type="button" variant="outline" className="min-h-11" onClick={onRetry}>{ux.mapRetry}</Button>
        {action}
      </div>
    </div>
  );
}

export function MapStatus({ ux, action, onRetry }: { ux: UxLabels; action?: ReactNode; onRetry: () => void }) {
  const { map, isLoaded } = useMap();
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (!map) return;
    let loaded = isLoaded;
    const onError = () => {
      if (!loaded) setFailed(true);
    };
    const onLoad = () => {
      loaded = true;
      setFailed(false);
    };
    if (!loaded && map.getContainer().dataset.mapError === "true") onError();
    map.on("error", onError);
    map.on("load", onLoad);
    const timer = loaded ? undefined : window.setTimeout(() => {
      if (!loaded) setFailed(true);
    }, 15000);
    return () => {
      map.off("error", onError);
      map.off("load", onLoad);
      if (timer) window.clearTimeout(timer);
    };
    // Attach to each map instance once.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [map]);

  if (!failed) return null;
  return <MapMessage ux={ux} action={action} onRetry={onRetry} />;
}

class Boundary extends Component<
  { children: ReactNode; fallback: ReactNode },
  { failed: boolean }
> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}

export function MapBoundary({ children, ux, action, onRetry }: { children: ReactNode; ux: UxLabels; action?: ReactNode; onRetry: () => void }) {
  return (
    <Boundary fallback={<MapMessage ux={ux} action={action} onRetry={onRetry} />}>
      {children}
    </Boundary>
  );
}
