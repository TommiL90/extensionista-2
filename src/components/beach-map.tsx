"use client";
import { Map, MapControls, MapMarker, MarkerContent, MarkerPopup } from "@/components/ui/map";
import { gmapsUrl, wazeUrl } from "@/lib/links";
import type { Locale } from "@/messages";
import type { ExplorerLabels, ExplorerPoint } from "./beach-explorer";

function Pin({ p, active }: { p: ExplorerPoint; active: boolean }) {
  const ring = active ? " scale-125 ring-4 ring-sun" : "";
  if (p.rank) return <span className={"font-display flex size-8 items-center justify-center rounded-full border-[3px] border-sun bg-primary text-sm text-white shadow" + ring}>{p.rank}</span>;
  if (p.condition === "PROPRIA") return <span className={"flex size-6 items-center justify-center rounded-full border-[3px] border-white bg-propria-solid text-xs font-bold text-white shadow" + ring} aria-hidden="true">✓</span>;
  if (p.condition === "IMPROPRIA") return <span className={"flex size-5 rotate-45 items-center justify-center border-[3px] border-white bg-impropria-solid shadow" + ring} aria-hidden="true"><span className="-rotate-45 text-[10px] font-bold text-white">✕</span></span>;
  return <span className={"block size-5 rounded-full border-[3px] border-dashed border-stale-foreground bg-white shadow" + ring} aria-hidden="true" />;
}

export function BeachMap({ points, labels, locale, highlight }: { points: ExplorerPoint[]; labels: ExplorerLabels; locale: Locale; highlight: number | null }) {
  return (
    <div className="relative h-full overflow-hidden rounded-2xl border">
      <Map center={[-48.49, -27.6]} zoom={10} cooperativeGestures>
        <MapControls />
        {points.map((p) => (
          <MapMarker key={p.id} longitude={p.lng} latitude={p.lat}>
            <MarkerContent><Pin p={p} active={highlight === p.id} /></MarkerContent>
            <MarkerPopup closeButton className="w-64">
              <div className="space-y-1.5 text-sm">
                <p className="font-bold">{p.beach} · {labels.point} {p.id}</p>
                <p className="font-semibold">{labels.status[p.condition]}</p>
                {p.collection && <p>{labels.collection}: {p.collectionLabel ?? p.collection.split("-").reverse().join("/")}</p>}
                <p className="flex flex-wrap gap-2 pt-1">
                  <a className="underline" href={"/" + locale + "/pontos/" + p.id}>{labels.details}</a>
                  <a className="underline" href={wazeUrl(p.lat, p.lng)} target="_blank" rel="noopener noreferrer">{labels.waze}</a>
                  <a className="underline" href={gmapsUrl(p.lat, p.lng)} target="_blank" rel="noopener noreferrer">{labels.gmaps}</a>
                </p>
              </div>
            </MarkerPopup>
          </MapMarker>
        ))}
      </Map>
      <ul className="absolute bottom-2 left-2 flex flex-wrap gap-2 rounded-lg bg-card/95 p-2 text-xs font-semibold shadow">
        <li>✓ {labels.status.PROPRIA}</li><li>◆ {labels.status.IMPROPRIA}</li><li>◌ {labels.status.SUSPENSO}</li>
      </ul>
    </div>
  );
}
