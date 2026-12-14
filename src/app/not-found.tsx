import type { Metadata } from "next";
import Link from "next/link";
import { ErrorScreen } from "@/components/shared/ErrorScreen";
import { buttonVariants } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "Página não encontrada · Jumper Guard",
};

// Qualquer endereço que não existe no site cai aqui.
export default function NotFound() {
  return (
    <main className="flex min-h-svh flex-col bg-background">
      <ErrorScreen
        showBrand
        code="404"
        title="Página não encontrada"
        description="O endereço pode estar incorreto ou a página não existe mais."
      >
        <Link
          href="/dashboard"
          className={buttonVariants({ className: "min-h-11 rounded-xl px-5" })}
        >
          Voltar ao início
        </Link>
      </ErrorScreen>
    </main>
  );
}
