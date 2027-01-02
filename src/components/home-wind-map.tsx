"use client";
import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import type { WindFlow } from "@/lib/conditions";
import type { Locale } from "@/messages";
import { loadHomeDeferred, type HomeDeferredData } from "./home-deferred";

const BeachMap = dynamic(() => import("./beach-map").then((m) => m.BeachMap), {
  ssr: false,
  loading: () => <div className="size-full animate-pulse rounded-2xl border bg-muted" />,
});

export function HomeWindMap(props: { locale: Locale; windFlow: WindFlow[]; showLabel: string; loadingLabel: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  const [data, setData] = useState<HomeDeferredData | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (!("IntersectionObserver" in window)) {
      const t = setTimeout(() => setVisible(true), 0);
      return () => clearTimeout(t);
    }
    const io = new IntersectionObserver((entries) => {
      if (entries.some((e) => e.isIntersecting)) {
        setVisible(true);
        io.disconnect();
      }
    }, { rootMargin: "100px" });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // Os pontos e rótulos do mapa só são baixados quando o mapa vai aparecer.
  useEffect(() => {
    if (!visible || data) return;
    let cancelled = false;
    loadHomeDeferred(props.locale)
      .then((d) => {
        if (!cancelled) setData(d);
      })
      .catch(() => {
        if (!cancelled) setFailed(true);
      });
    return () => {
      cancelled = true;
    };
  }, [visible, data, props.locale]);

  const retry = () => {
    setFailed(false);
    loadHomeDeferred(props.locale).then(setData).catch(() => setFailed(true));
  };

  return (
    <div ref={ref} className="h-[380px] w-full sm:h-[460px]">
      {visible && data ? (
        <div className="lens-enter size-full">
          <BeachMap points={data.points} labels={data.labels} locale={props.locale} highlight={null} windFlow={props.windFlow} cooperative />
        </div>
      ) : visible && !failed ? (
        <div role="status" className="flex size-full animate-pulse items-center justify-center rounded-2xl border bg-muted text-sm font-semibold text-foreground">
          {props.loadingLabel}
        </div>
      ) : (
        <button
          type="button"
          onClick={() => {
            setVisible(true);
            if (failed) retry();
          }}
          className="flex size-full items-center justify-center rounded-2xl border bg-muted text-sm font-semibold text-foreground transition-colors hover:bg-accent tap-press"
        >
          {props.showLabel}
        </button>
      )}
    </div>
  );
}
