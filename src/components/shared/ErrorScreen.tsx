import type { ReactNode } from "react";
import { Brand } from "@/components/layout/Brand";

type ErrorScreenProps = {
  code?: string;
  title: string;
  description: string;
  children: ReactNode;
  showBrand?: boolean;
};

// Conteúdo comum das páginas de erro (not-found, error e global-error).
export function ErrorScreen({
  code,
  title,
  description,
  children,
  showBrand = false,
}: ErrorScreenProps) {
  return (
    <div className="flex flex-1 flex-col items-center justify-center px-4 py-12 text-center">
      {showBrand ? <Brand className="mb-10" /> : null}
      {code ? (
        <p className="text-sm font-semibold tracking-widest text-primary">
          {code}
        </p>
      ) : null}
      <h1 className="mt-2 text-2xl font-semibold tracking-tight sm:text-3xl">
        {title}
      </h1>
      <p className="mt-3 max-w-md text-sm leading-6 text-muted-foreground">
        {description}
      </p>
      <div className="mt-7 flex flex-wrap justify-center gap-3">{children}</div>
    </div>
  );
}
