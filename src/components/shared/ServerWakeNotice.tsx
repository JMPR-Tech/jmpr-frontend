"use client";

import { useSyncExternalStore } from "react";
import { LoaderCircle } from "lucide-react";
import { hasSlowRequests, subscribeSlowRequests } from "@/lib/api";

// Aparece quando alguma chamada à API passa de alguns segundos, o que
// costuma ser o servidor acordando no plano gratuito.
export function ServerWakeNotice() {
  const slow = useSyncExternalStore(
    subscribeSlowRequests,
    hasSlowRequests,
    () => false,
  );

  if (!slow) {
    return null;
  }

  return (
    <div
      role="status"
      className="fixed inset-x-4 bottom-4 z-[70] mx-auto flex max-w-md items-start gap-3 rounded-2xl border border-border bg-white p-4 text-sm shadow-lg"
    >
      <LoaderCircle
        aria-hidden="true"
        className="mt-0.5 size-5 shrink-0 animate-spin text-primary"
      />
      <p className="leading-5 text-foreground">
        <span className="font-semibold">
          Aguarde alguns instantes enquanto a conexão é estabelecida.
        </span>{" "}
        <span className="text-muted-foreground">
          Na primeira vez isso pode levar até 1 minuto.
        </span>
      </p>
    </div>
  );
}
