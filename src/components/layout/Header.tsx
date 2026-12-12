"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Bell, Menu, X } from "lucide-react";
import { Brand } from "@/components/layout/Brand";
import { useCustomerAccount } from "@/components/accounts/CustomerAccountProvider";
import {
  allNavigation,
  isNavigationItemActive,
} from "@/components/layout/navigation";
import { dashboardMockData } from "@/features/dashboard/mockData";
import { useLogout } from "@/hooks/useLogout";

function getInitials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part.charAt(0))
    .join("")
    .toLocaleUpperCase("pt-BR");
}

function NotificationsButton() {
  return (
    <button
      type="button"
      aria-label={`Notificações, ${dashboardMockData.unreadNotifications} não lidas`}
      className="relative inline-flex size-11 shrink-0 items-center justify-center rounded-xl text-muted-foreground transition-colors hover:bg-surface hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
    >
      <Bell aria-hidden="true" className="size-5" />
      <span
        aria-hidden="true"
        className="absolute right-2.5 top-2.5 size-2 rounded-full border-2 border-background bg-primary"
      />
    </button>
  );
}

export function Header() {
  const pathname = usePathname();

  return <HeaderContent key={pathname} pathname={pathname} />;
}

function HeaderContent({ pathname }: { pathname: string }) {
  const { customer, customerStatus, account } = useCustomerAccount();
  const [menuOpen, setMenuOpen] = useState(false);
  const { logout, isLoggingOut } = useLogout();
  const menuRef = useRef<HTMLDivElement>(null);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const currentPage =
    allNavigation.find((item) =>
      isNavigationItemActive(pathname, item.href),
    )?.label ?? "Início";
  const customerName =
    customer?.nomeCompleto ??
    (customerStatus === "loading"
      ? "Carregando dados..."
      : "Cliente não identificado");

  useEffect(() => {
    if (!menuOpen) {
      return;
    }

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setMenuOpen(false);
      }
    }

    function handlePointerDown(event: PointerEvent) {
      const target = event.target;
      if (!(target instanceof Node)) {
        return;
      }

      if (
        !menuRef.current?.contains(target) &&
        !menuButtonRef.current?.contains(target)
      ) {
        setMenuOpen(false);
      }
    }

    document.addEventListener("keydown", handleKeyDown);
    document.addEventListener("pointerdown", handlePointerDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", handleKeyDown);
      document.removeEventListener("pointerdown", handlePointerDown);
    };
  }, [menuOpen]);

  return (
    <header className="sticky top-0 z-50 border-b border-border bg-background/95 lg:z-30">
      <div className="mx-auto hidden min-h-[76px] max-w-[1600px] items-center justify-between gap-6 px-8 lg:flex">
        <div>
          <p className="text-xs font-medium uppercase tracking-[0.12em] text-muted-foreground">
            Área do cliente
          </p>
          <p className="mt-1 text-xl font-semibold tracking-tight">
            {currentPage}
          </p>
        </div>

        <div className="flex min-w-0 items-center gap-4">
          <NotificationsButton />
          <div className="h-9 w-px bg-border" />
          <div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-complementary/35 text-sm font-semibold text-primary">
            {customer?.nomeCompleto ? getInitials(customer.nomeCompleto) : "—"}
          </div>
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold">
              {customerName}
            </p>
            <p className="truncate text-xs text-muted-foreground">
              {account?.numeroConta
                ? `Conta •••• ${account.numeroConta.slice(-4)}`
                : "Conta indisponível"}
            </p>
          </div>
        </div>
      </div>

      <div className="relative grid min-h-16 grid-cols-[44px_minmax(0,1fr)_44px] items-center px-3 lg:hidden">
        <button
          ref={menuButtonRef}
          type="button"
          aria-label={menuOpen ? "Fechar menu" : "Abrir menu"}
          aria-expanded={menuOpen}
          aria-controls="mobile-navigation-drawer"
          onClick={() => setMenuOpen((open) => !open)}
          className="inline-flex size-11 items-center justify-center rounded-xl text-foreground transition-colors hover:bg-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          {menuOpen ? (
            <X aria-hidden="true" className="size-5" />
          ) : (
            <Menu aria-hidden="true" className="size-5" />
          )}
        </button>
        <Link
          href="/dashboard"
          aria-label="Jumper Guard - início"
          className="justify-self-center"
        >
          <Brand compact />
        </Link>
        <div className="justify-self-end">
          <NotificationsButton />
        </div>

        <div
          ref={menuRef}
          id="mobile-navigation-drawer"
          role="dialog"
          aria-modal={menuOpen ? "true" : undefined}
          aria-label="Menu de navegação"
          hidden={!menuOpen}
          className="fixed left-0 top-16 z-50 flex w-[min(84vw,20rem)] flex-col overflow-y-auto border-r border-border bg-background px-5 pb-6 pt-5 shadow-2xl lg:hidden"
          style={{
            bottom: "calc(5rem + env(safe-area-inset-bottom))",
          }}
        >
          <div className="mb-7 flex items-center justify-between">
            <Link
              href="/dashboard"
              aria-label="Jumper Guard - início"
              onClick={() => setMenuOpen(false)}
            >
              <Brand />
            </Link>
            <button
              type="button"
              aria-label="Fechar menu"
              onClick={() => setMenuOpen(false)}
              className="inline-flex size-10 items-center justify-center rounded-xl text-muted-foreground transition-colors hover:bg-surface hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <X aria-hidden="true" className="size-5" />
            </button>
          </div>
          <nav aria-label="Menu principal" className="space-y-1">
            {allNavigation.map(({ href, label, icon: Icon, action }) => {
              const active = isNavigationItemActive(pathname, href);
              const className = `flex min-h-12 items-center gap-3 rounded-xl px-4 text-sm font-medium ${
                active
                  ? "bg-primary/10 text-primary"
                  : "text-muted-foreground hover:bg-surface hover:text-foreground"
              }`;
              const content = (
                <>
                  <Icon aria-hidden="true" className="size-5" />
                  {label}
                </>
              );

              if (action === "logout") {
                return (
                  <button
                    key={label}
                    type="button"
                    onClick={() => void logout()}
                    disabled={isLoggingOut}
                    aria-busy={isLoggingOut}
                    className={`${className} w-full text-left disabled:opacity-60`}
                  >
                    <Icon aria-hidden="true" className="size-5" />
                    {isLoggingOut ? "Saindo..." : label}
                  </button>
                );
              }

              return href ? (
                <Link
                  key={label}
                  href={href}
                  aria-current={active ? "page" : undefined}
                  onClick={() => setMenuOpen(false)}
                  className={className}
                >
                  {content}
                </Link>
              ) : (
                <span
                  key={label}
                  aria-disabled="true"
                  className={`${className} cursor-not-allowed opacity-60`}
                >
                  {content}
                </span>
              );
            })}
          </nav>
        </div>
        {menuOpen ? (
          <button
            type="button"
            aria-label="Fechar menu"
            onClick={() => setMenuOpen(false)}
            className="fixed inset-x-0 top-16 z-40 bg-foreground/35 backdrop-blur-[1px] lg:hidden"
            style={{
              bottom: "calc(5rem + env(safe-area-inset-bottom))",
            }}
          />
        ) : null}
      </div>
    </header>
  );
}
