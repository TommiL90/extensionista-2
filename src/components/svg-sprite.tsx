import { SPRITE_ICONS } from "./sprite-icons";
import {
  ILHA_PATH,
  LAGOA_CONCEICAO_PATH,
  LAGOA_PERI_PATH,
  MAINLAND_PATH,
} from "@/lib/floripa-map-geometry";

/**
 * Base cartográfica dos mini mapas da ilha, definida uma única vez por página.
 * Cada <IslandMiniMap> só referencia este <symbol> com <use>, em vez de repetir ~2 KB de paths.
 * As cores vêm de variáveis CSS definidas em cada <svg> que o usa (tema claro / cartão escuro).
 */
export function SvgSprite() {
  return (
    <svg aria-hidden="true" focusable="false" width="0" height="0" style={{ position: "absolute", width: 0, height: 0, overflow: "hidden" }}>
      <symbol id="qp-minimap-base" viewBox="0 0 100 100">
        <rect width="100" height="100" fill="var(--mm-ocean)" />
        <path d={MAINLAND_PATH} fill="var(--mm-land)" stroke="var(--mm-stroke)" strokeWidth="0.9" strokeLinejoin="round" />
        <path d={ILHA_PATH} fill="var(--mm-land)" stroke="var(--mm-stroke)" strokeWidth="0.9" strokeLinejoin="round" />
        <path d={LAGOA_CONCEICAO_PATH} fill="var(--mm-ocean)" stroke="var(--mm-stroke)" strokeWidth="0.7" strokeLinejoin="round" />
        <path d={LAGOA_PERI_PATH} fill="var(--mm-ocean)" stroke="var(--mm-stroke)" strokeWidth="0.7" strokeLinejoin="round" />
      </symbol>
      {(Object.keys(SPRITE_ICONS) as (keyof typeof SPRITE_ICONS)[]).map((name) => (
        <symbol key={name} id={"qp-i-" + name} viewBox="0 0 24 24">
          {SPRITE_ICONS[name].body}
        </symbol>
      ))}
    </svg>
  );
}
