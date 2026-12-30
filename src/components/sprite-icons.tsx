import type { CSSProperties } from "react";
import { cn } from "@/lib/utils";

/**
 * Ícones repetidos dezenas de vezes por página (condições, selos, setas).
 * O desenho fica uma única vez em <SvgSprite>; aqui só se referencia com <use>,
 * o que reduz bastante o HTML de /praias. Mesmo traço e classes que os ícones lucide.
 */
export const SPRITE_ICONS = {
  wind: { cls: "lucide-wind", body: <><path d="M12.8 19.6A2 2 0 1 0 14 16H2" /><path d="M17.5 8a2.5 2.5 0 1 1 2 4H2" /><path d="M9.8 4.4A2 2 0 1 1 11 8H2" /></> },
  waves: { cls: "lucide-waves-horizontal lucide-waves", body: <><path d="M2 12q2.5 2 5 0t5 0 5 0 5 0" /><path d="M2 19q2.5 2 5 0t5 0 5 0 5 0" /><path d="M2 5q2.5 2 5 0t5 0 5 0 5 0" /></> },
  thermometer: { cls: "lucide-thermometer", body: <path d="M14 4v10.54a4 4 0 1 1-4 0V4a2 2 0 0 1 4 0" /> },
  "arrow-up": { cls: "lucide-arrow-up", body: <><path d="m5 12 7-7 7 7" /><path d="M12 19V5" /></> },
  "chevron-right": { cls: "lucide-chevron-right", body: <path d="m9 18 6-6-6-6" /> },
  "chevron-down": { cls: "lucide-chevron-down", body: <path d="m6 9 6 6 6-6" /> },
  "circle-check": { cls: "lucide-circle-check lucide-check-circle-2", body: <><circle cx="12" cy="12" r="10" /><path d="m16 9-5.5 5.5L8 12" /></> },
  clock: { cls: "lucide-clock", body: <><circle cx="12" cy="12" r="10" /><path d="M12 6v6l4 2" /></> },
} as const;

export type SpriteIconName = keyof typeof SPRITE_ICONS;

interface IconProps {
  className?: string;
  strokeWidth?: number;
  style?: CSSProperties;
  "aria-hidden"?: boolean | "true" | "false";
}

function makeIcon(name: SpriteIconName) {
  const cls = SPRITE_ICONS[name].cls;
  return function SpriteIcon({ className, strokeWidth = 2, style, ...rest }: IconProps) {
    return (
      <svg
        xmlns="http://www.w3.org/2000/svg"
        width="24"
        height="24"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
        className={cn("lucide", cls, className)}
        style={style}
        aria-hidden={rest["aria-hidden"]}
      >
        <use href={"#qp-i-" + name} />
      </svg>
    );
  };
}

export const Wind = makeIcon("wind");
export const Waves = makeIcon("waves");
export const Thermometer = makeIcon("thermometer");
export const ArrowUp = makeIcon("arrow-up");
export const ChevronRight = makeIcon("chevron-right");
export const ChevronDown = makeIcon("chevron-down");
export const CircleCheck = makeIcon("circle-check");
export const Clock = makeIcon("clock");
