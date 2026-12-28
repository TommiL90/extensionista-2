"use client";
import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import type { WindFlow } from "@/lib/conditions";
import type { Locale } from "@/messages";
import type { ExplorerLabels, ExplorerPoint } from "./beach-explorer";

const BeachMap = dynamic(() => import("./beach-map").then((m) => m.BeachMap), { ssr: false });

export function HomeWindMap(props: { points: ExplorerPoint[]; labels: ExplorerLabels; locale: Locale; windFlow: WindFlow[]; showLabel: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (!("IntersectionObserver" in window)) return;
    const io = new IntersectionObserver((entries) => {
      if (entries.some((e) => e.isIntersecting)) {
        setVisible(true);
        io.disconnect();
      }
    }, { rootMargin: "100px" });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <div ref={ref} className="h-[380px] w-full sm:h-[460px]">
      {visible ? (
        <BeachMap points={props.points} labels={props.labels} locale={props.locale} highlight={null} windFlow={props.windFlow} cooperative />
      ) : (
        <button type="button" onClick={() => setVisible(true)} className="flex size-full items-center justify-center rounded-2xl border bg-muted text-sm font-semibold text-foreground">
          {props.showLabel}
        </button>
      )}
    </div>
  );
}
