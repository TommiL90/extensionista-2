"use client";
import { ArrowLeft } from "lucide-react";
import { useSyncExternalStore } from "react";
import { Link } from "@/i18n/navigation";
import { beachesReturnPath } from "@/lib/navigation-url";
import type { Locale } from "@/messages";

function subscribe() {
  return () => {};
}
function snapshot() {
  try {
    return sessionStorage.getItem("qp-praias-query");
  } catch {
    return null;
  }
}

export function BackToBeaches({ locale, label }: { locale: Locale; label: string }) {
  const saved = useSyncExternalStore(subscribe, snapshot, () => null);
  return (
    <Link
      href={beachesReturnPath(saved)}
      locale={locale}
      className="inline-flex min-h-11 items-center gap-1.5 rounded-full border bg-card px-3.5 text-sm font-semibold text-foreground hover:bg-accent tap-press"
    >
      <ArrowLeft className="size-4" aria-hidden="true" />
      {label}
    </Link>
  );
}
