"use client";
import { useEffect } from "react";
import { captureInstallPrompt } from "@/lib/install-prompt";

export function SwRegister() {
  useEffect(() => captureInstallPrompt(), []);
  useEffect(() => { if ("serviceWorker" in navigator && process.env.NODE_ENV === "production") navigator.serviceWorker.register("/sw.js").catch(() => {}); }, []);
  return null;
}
