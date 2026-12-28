"use client";
import { Download } from "lucide-react";
import { useSyncExternalStore } from "react";
import { Button } from "@/components/ui/button";
import { installSnapshot, promptInstall, subscribeInstall } from "@/lib/install-prompt";
import { cn } from "@/lib/utils";

type Platform = "ios" | "android" | "desktop";

function detectPlatform(): Platform {
  const ua = navigator.userAgent;
  if (/iPad|iPhone|iPod/.test(ua) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1)) return "ios";
  if (/Android/i.test(ua)) return "android";
  return "desktop";
}
const noopSubscribe = () => () => {};

export function InstallApp({ labels }: {
  labels: {
    ios: string;
    android: string;
    desktop: string;
    button: string;
    current: string;
    installed: string;
  };
}) {
  const platform = useSyncExternalStore<Platform | null>(noopSubscribe, detectPlatform, () => null);
  const state = useSyncExternalStore(subscribeInstall, installSnapshot, () => "none" as const);
  const order: Platform[] = platform ? [platform, ...(["ios", "android", "desktop"] as Platform[]).filter((p) => p !== platform)] : ["ios", "android", "desktop"];

  return (
    <div className="flex flex-col gap-4">
      {state === "available" && (
        <Button type="button" onClick={() => void promptInstall()} className="min-h-12 w-full text-base sm:w-auto sm:self-start">
          <Download aria-hidden="true" />
          {labels.button}
        </Button>
      )}
      {state === "installed" && <p role="status" className="rounded-xl bg-secondary p-3 text-sm font-semibold text-secondary-foreground">{labels.installed}</p>}
      <ol className="flex flex-col gap-2">
        {order.map((p) => (
          <li
            key={p}
            aria-current={p === platform ? "true" : undefined}
            className={cn(
              "rounded-xl border p-3.5",
              p === platform ? "border-primary bg-secondary text-secondary-foreground" : "bg-card text-muted-foreground",
            )}
          >
            {p === platform && <p className="mb-1 text-xs font-bold text-primary">{labels.current}</p>}
            <p>{labels[p]}</p>
          </li>
        ))}
      </ol>
    </div>
  );
}
