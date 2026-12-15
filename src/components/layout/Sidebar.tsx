"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Brand } from "@/components/layout/Brand";
import { useLogout } from "@/hooks/useLogout";
import {
  allNavigation,
  isNavigationItemActive,
} from "@/components/layout/navigation";

function NavigationLinks() {
  const pathname = usePathname();
  const { logout, isLoggingOut } = useLogout();

  return (
    <nav aria-label="Navegação principal" className="flex-1 space-y-1">
      {allNavigation.map(({ href, label, icon: Icon, action }) => {
        const active = isNavigationItemActive(pathname, href);
        const className = `flex min-h-11 items-center gap-3 rounded-xl px-3.5 text-sm font-medium transition-colors ${
          active
            ? "bg-primary/10 text-primary"
            : "text-muted-foreground hover:bg-surface hover:text-foreground"
        }`;
        const content = (
          <>
            <Icon aria-hidden="true" className="size-5 shrink-0" />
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
              <Icon aria-hidden="true" className="size-5 shrink-0" />
              {isLoggingOut ? "Saindo..." : label}
            </button>
          );
        }

        return href ? (
          <Link
            key={label}
            href={href}
            aria-current={active ? "page" : undefined}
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
  );
}

export function Sidebar() {
  return (
    <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 flex-col border-r border-border bg-background px-5 py-7 lg:flex">
      <Link
        href="/dashboard"
        aria-label="Jumper Guard - início"
        className="mb-10 px-1"
      >
        <Brand />
      </Link>
      <NavigationLinks />
    </aside>
  );
}
