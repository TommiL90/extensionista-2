"use client";
import { useCallback, useRef, useState } from "react";
import type { Coords } from "@/lib/geo";

/** Localização só por ação da pessoa; fica apenas na memória desta página. */
export function useGeolocation() {
  const [coords, setCoords] = useState<Coords | null>(null);
  const [state, setState] = useState<"idle" | "loading" | "error">("idle");
  const busy = useRef(false);

  const request = useCallback((onSuccess?: (c: Coords) => void) => {
    if (busy.current) return;
    if (!("geolocation" in navigator)) {
      setState("error");
      return;
    }
    busy.current = true;
    setState("loading");
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        busy.current = false;
        const c = { lat: pos.coords.latitude, lng: pos.coords.longitude };
        setCoords(c);
        setState("idle");
        onSuccess?.(c);
      },
      () => {
        busy.current = false;
        setState("error");
      },
      { enableHighAccuracy: false, timeout: 10000, maximumAge: 60000 },
    );
  }, []);

  return { coords, setCoords, state, setState, request };
}
