"use client";

import { useEffect } from "react";
import { ErrorScreen } from "@/components/shared/ErrorScreen";
import { Button } from "@/components/ui/button";
import "./globals.css";

// Erro no layout principal: substitui a página inteira, por isso tem o
// próprio <html> e <body>.
export default function GlobalError({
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
    <html lang="pt-BR" className="h-full antialiased">
      <body className="flex min-h-full flex-col bg-background">
        <title>Algo deu errado · Jumper Guard</title>
        <ErrorScreen
          showBrand
          title="Algo deu errado"
          description="Não foi possível carregar o Jumper Guard. Seus dados continuam seguros. Tente novamente em instantes."
        >
          <Button className="min-h-11 rounded-xl px-5" onClick={() => retry()}>
            Tentar novamente
          </Button>
        </ErrorScreen>
      </body>
    </html>
  );
}
