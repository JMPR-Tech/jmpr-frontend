"use client";

import { useEffect } from "react";
import { ErrorState } from "@/components/ui/states";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("[Jumper Guard] Uma seção encontrou um erro.", error);
  }, [error]);

  return (
    <main className="mx-auto flex min-h-[60svh] max-w-lg items-center px-5">
      <div className="w-full">
        <ErrorState
          message="Não foi possível carregar esta área."
          onRetry={reset}
        />
      </div>
    </main>
  );
}
