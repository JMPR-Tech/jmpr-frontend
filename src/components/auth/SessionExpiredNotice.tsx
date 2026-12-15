"use client";

import { useSearchParams } from "next/navigation";

// Aviso mostrado quando a área do cliente manda para o login porque a sessão
// expirou (ver LogoutSync).
export function SessionExpiredNotice() {
  const searchParams = useSearchParams();

  if (searchParams.get("motivo") !== "sessao-expirada") {
    return null;
  }

  return (
    <p
      role="status"
      className="mt-5 rounded-xl border border-border bg-background px-3.5 py-3 text-sm leading-5 text-muted-foreground"
    >
      Sua sessão expirou. Entre novamente para continuar.
    </p>
  );
}
