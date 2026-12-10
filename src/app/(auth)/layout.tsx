"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Brand } from "@/components/layout/Brand";

export default function AuthLayout({ children }: { children: ReactNode }) {
  const pathname = usePathname();

  if (pathname === "/cadastro") {
    return children;
  }

  return (
    <div className="relative flex min-h-svh flex-col overflow-hidden bg-background">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-32 top-20 size-72 rounded-full bg-complementary/20 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-32 bottom-10 size-80 rounded-full bg-cta/30 blur-3xl"
      />

      <header className="relative mx-auto flex w-full max-w-7xl items-center justify-between px-5 py-6 sm:px-8">
        <Link href="/login" aria-label="Jumper Guard - página de login">
          <Brand />
        </Link>
        <span className="hidden text-sm font-medium text-muted-foreground sm:block">
          Segurança para seguir em frente
        </span>
      </header>

      <main className="relative flex flex-1 items-center justify-center px-4 py-8">
        <section className="w-full max-w-md rounded-3xl border border-white/80 bg-white/85 p-7 shadow-xl shadow-primary/5 backdrop-blur sm:p-9">
          {children}
        </section>
      </main>

      <footer className="relative px-4 pb-6 text-center text-xs text-muted-foreground">
        Jumper Guard · Plataforma financeira com foco em segurança
      </footer>
    </div>
  );
}
