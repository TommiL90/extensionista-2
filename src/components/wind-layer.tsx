"use client";
import { useEffect } from "react";
import { useMap } from "@/components/ui/map";
import type { WindFlow } from "@/lib/conditions";

type Cell = { lng: number; lat: number; to: number; speed: number; phase: number };

function cycleDuration(speed: number): number {
  if (speed >= 25) return 1400;
  if (speed >= 12) return 2000;
  return 2800;
}

function arrowLength(speed: number): number {
  if (speed < 3) return 8;
  if (speed >= 25) return 24;
  if (speed >= 12) return 20;
  return 16;
}

/** Camada leve de setas sincronizada com o MapLibre. Usa apenas o snapshot enviado pelo servidor. */
export function WindLayer({ flow, enabled = true }: { flow: WindFlow[]; enabled?: boolean }) {
  const { map } = useMap();

  useEffect(() => {
    if (!map || !enabled || flow.length === 0) return;
    const container = map.getContainer();
    const canvas = document.createElement("canvas");
    canvas.dataset.windLayer = "animated";
    canvas.setAttribute("aria-hidden", "true");
    canvas.style.cssText = "position:absolute;inset:0;width:100%;height:100%;pointer-events:none;";
    // Acima do mapa base e abaixo dos marcadores das praias.
    const base = map.getCanvas();
    map.getCanvasContainer().insertBefore(canvas, base.nextSibling);
    const ctx = canvas.getContext("2d");
    if (!ctx) {
      canvas.remove();
      return;
    }

    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    let reduced = media.matches;
    let width = 0, height = 0, frame = 0, last = 0;
    let visible = true;
    let cells: Cell[] = [];

    const build = () => {
      width = container.clientWidth;
      height = container.clientHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const spacing = Math.max(64, Math.sqrt((width * height) / 90));
      cells = [];
      let row = 0;
      for (let y = spacing / 2; y < height + spacing / 2; y += spacing, row++) {
        for (let x = (row % 2 ? spacing : spacing / 2); x < width + spacing / 2; x += spacing) {
          const ll = map.unproject([x, y]);
          let best = flow[0], bestD = Infinity;
          for (const f of flow) {
            const dx = (f.lng - ll.lng) * 0.89, dy = f.lat - ll.lat;
            const d = dx * dx + dy * dy;
            if (d < bestD) { bestD = d; best = f; }
          }
          cells.push({ lng: ll.lng, lat: ll.lat, to: best.to, speed: best.speed, phase: ((row * 0.37 + x * 0.013) % 1) });
        }
      }
    };

    const draw = (time: number) => {
      ctx.clearRect(0, 0, width, height);
      const bearing = map.getBearing();
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      for (const c of cells) {
        const p = map.project([c.lng, c.lat]);
        const a = ((c.to - bearing) * Math.PI) / 180;
        const dx = Math.sin(a), dy = -Math.cos(a);
        const calm = c.speed < 3;
        const cycle = reduced || calm ? 0.5 : (time / cycleDuration(c.speed) + c.phase) % 1;
        const shift = reduced || calm ? 0 : (cycle - 0.5) * 30;
        const alpha = reduced || calm ? 0.85 : Math.sin(cycle * Math.PI) * 0.9;
        const len = arrowLength(c.speed);
        const x = p.x + dx * shift, y = p.y + dy * shift;
        const x1 = x - dx * len / 2, y1 = y - dy * len / 2;
        const x2 = x + dx * len / 2, y2 = y + dy * len / 2;
        ctx.globalAlpha = alpha;
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.moveTo(x2 - dx * 6 - dy * 5, y2 - dy * 6 + dx * 5);
        ctx.lineTo(x2, y2);
        ctx.lineTo(x2 - dx * 6 + dy * 5, y2 - dy * 6 - dx * 5);
        ctx.strokeStyle = "rgba(255,255,255,0.9)";
        ctx.lineWidth = 5;
        ctx.stroke();
        ctx.strokeStyle = "#0a5c7d";
        ctx.lineWidth = 2.2;
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
    };

    const loop = (time: number) => {
      frame = 0;
      if (reduced || !visible || document.hidden) return;
      if (time - last >= 33) {
        last = time;
        draw(time);
      }
      if (!reduced) frame = requestAnimationFrame(loop);
    };
    const start = () => {
      if (!reduced && !frame && visible && !document.hidden) frame = requestAnimationFrame(loop);
    };
    const refresh = () => {
      build();
      draw(performance.now());
    };
    const ro = new ResizeObserver(() => {
      refresh();
      start();
    });
    ro.observe(container);
    const onMove = () => {
      // Redesenha nas posições geográficas durante o movimento; reconstrói a grade ao terminar.
      draw(performance.now());
    };
    const onMotion = () => {
      reduced = media.matches;
      canvas.dataset.windLayer = reduced ? "static" : "animated";
      if (frame) cancelAnimationFrame(frame);
      frame = 0;
      draw(performance.now());
      start();
    };

    canvas.dataset.windLayer = reduced ? "static" : "animated";
    build();
    draw(performance.now());
    map.on("move", onMove);
    map.on("moveend", refresh);
    media.addEventListener("change", onMotion);
    document.addEventListener("visibilitychange", start);
    const io = new IntersectionObserver((entries) => {
      visible = entries[0]?.isIntersecting ?? true;
      if (visible) start();
    });
    io.observe(container);
    start();

    return () => {
      if (frame) cancelAnimationFrame(frame);
      io.disconnect();
      ro.disconnect();
      map.off("move", onMove);
      map.off("moveend", refresh);
      media.removeEventListener("change", onMotion);
      document.removeEventListener("visibilitychange", start);
      canvas.remove();
    };
  }, [map, flow, enabled]);

  return null;
}
