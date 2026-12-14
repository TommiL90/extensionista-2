import {
  ILHA_PATH,
  LAGOA_CONCEICAO_PATH,
  LAGOA_PERI_PATH,
  MAINLAND_PATH,
  projectFloripa,
} from "@/lib/floripa-map-geometry";
import type { Condition } from "@/lib/types";
import { cn } from "@/lib/utils";

export interface MiniMapPin {
  id: number;
  lat: number;
  lng: number;
  condition: Condition;
  primary?: boolean;
}

const PIN_COLOR: Record<Condition, string> = {
  PROPRIA: "#0B7A45",
  IMPROPRIA: "#B3261E",
  SUSPENSO: "#3F505C",
};

function PinShape({
  x,
  y,
  condition,
  primary,
  onDark,
}: {
  x: number;
  y: number;
  condition: Condition;
  primary: boolean;
  onDark: boolean;
}) {
  const fill = PIN_COLOR[condition];
  const r = primary ? 4.4 : 2.7;

  return (
    <g>
      {primary && (
        <circle
          cx={x}
          cy={y}
          r={9}
          fill={onDark ? "#FFC233" : fill}
          fillOpacity={onDark ? 0.34 : 0.22}
        />
      )}
      {condition === "IMPROPRIA" ? (
        <rect
          x={x - r * 0.9}
          y={y - r * 0.9}
          width={r * 1.8}
          height={r * 1.8}
          rx={0.6}
          transform={`rotate(45 ${x} ${y})`}
          fill={fill}
          stroke="#FFFFFF"
          strokeWidth={primary ? 1.5 : 0.9}
        />
      ) : condition === "SUSPENSO" ? (
        <circle
          cx={x}
          cy={y}
          r={r}
          fill="#E8EDF1"
          stroke={fill}
          strokeWidth={primary ? 1.5 : 1}
          strokeDasharray="2 1.5"
        />
      ) : (
        <circle
          cx={x}
          cy={y}
          r={r}
          fill={fill}
          stroke={onDark && primary ? "#FFC233" : "#FFFFFF"}
          strokeWidth={primary ? 1.6 : 0.9}
        />
      )}
    </g>
  );
}

/**
 * Quadradinho cartográfico de Florianópolis (geometria real OSM) marcando o(s) ponto(s) da praia.
 * Renderiza em SSR sem WebGL, funciona offline e respeita forma + cor semântica.
 */
export function IslandMiniMap({
  pins,
  variant = "light",
  label,
  className,
}: {
  pins: MiniMapPin[];
  variant?: "light" | "on-dark";
  label: string;
  className?: string;
}) {
  const onDark = variant === "on-dark";
  const ocean = onDark ? "#074761" : "#DDECF1";
  const land = onDark ? "rgba(255,255,255,0.2)" : "#F5EFE4";
  const stroke = onDark ? "rgba(255,255,255,0.36)" : "#A8BCC7";

  const projected = pins.map((p) => ({
    ...p,
    ...projectFloripa(p.lat, p.lng),
  }));
  const ordered = [
    ...projected.filter((p) => !p.primary),
    ...projected.filter((p) => p.primary),
  ];

  return (
    <div
      className={cn(
        "relative shrink-0 overflow-hidden rounded-xl",
        onDark ? "ring-1 ring-inset ring-white/20" : "ring-1 ring-inset ring-foreground/10",
        className,
      )}
    >
      <svg
        viewBox="0 0 100 100"
        className="block size-full"
        role="img"
        aria-label={label}
      >
        <rect width="100" height="100" fill={ocean} />
        <path d={MAINLAND_PATH} fill={land} stroke={stroke} strokeWidth="0.9" strokeLinejoin="round" />
        <path d={ILHA_PATH} fill={land} stroke={stroke} strokeWidth="0.9" strokeLinejoin="round" />
        <path d={LAGOA_CONCEICAO_PATH} fill={ocean} stroke={stroke} strokeWidth="0.7" strokeLinejoin="round" />
        <path d={LAGOA_PERI_PATH} fill={ocean} stroke={stroke} strokeWidth="0.7" strokeLinejoin="round" />

        {ordered.map((p) => (
          <PinShape
            key={p.id}
            x={p.x}
            y={p.y}
            condition={p.condition}
            primary={!!p.primary || pins.length === 1}
            onDark={onDark}
          />
        ))}
      </svg>
    </div>
  );
}
