"use client";

import { useEffect } from "react";
import Link from "next/link";
import { ErrorScreen } from "@/components/shared/ErrorScreen";
import { Button, buttonVariants } from "@/components/ui/button";

// Erro inesperado numa tela da área do cliente. O menu continua na tela,
// porque o layout da área do cliente fica fora deste limite de erro.
export default function DashboardError({
  error,
  retry,
}: {
  error: unknown;
  retry: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <ErrorScreen
      title="Algo deu errado"
      description="Não foi possível mostrar esta tela. Seus dados continuam seguros. Tente novamente em instantes."
    >
      <Button className="min-h-11 rounded-xl px-5" onClick={() => retry()}>
        Tentar novamente
      </Button>
      <Link
        href="/dashboard"
        className={buttonVariants({
          variant: "outline",
          className: "min-h-11 rounded-xl px-5",
        })}
      >
        Voltar ao início
      </Link>
    </ErrorScreen>
  );
}
