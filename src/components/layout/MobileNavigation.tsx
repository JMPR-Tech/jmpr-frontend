"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { MoreHorizontal } from "lucide-react";
import {
  isNavigationItemActive,
  moreNavigation,
  primaryNavigation,
} from "@/components/layout/navigation";
import { useLogout } from "@/hooks/useLogout";

export function MobileNavigation() {
  const pathname = usePathname();
  const [moreOpen, setMoreOpen] = useState(false);
  const { logout, isLoggingOut } = useLogout();
  const moreActive = moreNavigation.some(({ href }) =>
    isNavigationItemActive(pathname, href),
  );

  return (
    <nav
      aria-label="Navegação mobile"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-background/95 px-2 pt-2 shadow-[0_-8px_24px_rgba(24,60,59,0.06)] backdrop-blur lg:hidden"
      style={{ paddingBottom: "max(0.5rem, env(safe-area-inset-bottom))" }}
    >
      <div
        id="mobile-more-navigation"
        role="region"
        aria-label="Mais opções de navegação"
        className={`absolute bottom-[calc(100%+0.75rem)] right-3 w-56 rounded-2xl border border-border bg-background p-2 shadow-xl ${
          moreOpen ? "" : "hidden"
        }`}
      >
        <p className="px-3 py-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
          Mais opções
        </p>
        {moreNavigation.map(({ href, label, icon: Icon, action }) => {
          const active = isNavigationItemActive(pathname, href);
          const className = `flex min-h-11 items-center gap-3 rounded-xl px-3 text-sm font-medium ${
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
              onClick={() => setMoreOpen(false)}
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
      </div>

      <div className="mx-auto grid max-w-lg grid-cols-4">
        {primaryNavigation.map(({ href, label, icon: Icon }) => {
          const active = isNavigationItemActive(pathname, href);

          if (href === null) {
            return (
              <span
                key={label}
                aria-disabled="true"
                className="flex min-h-14 flex-col items-center justify-center gap-1 rounded-xl text-[11px] font-medium text-muted-foreground/60"
              >
                <Icon aria-hidden="true" className="size-5" />
                <span>{label}</span>
              </span>
            );
          }

          return (
            <Link
              key={label}
              href={href}
              aria-current={active ? "page" : undefined}
              className={`flex min-h-14 flex-col items-center justify-center gap-1 rounded-xl text-[11px] font-medium transition-colors ${
                active ? "text-primary" : "text-muted-foreground"
              }`}
            >
              <Icon aria-hidden="true" className="size-5" />
              <span>{label}</span>
            </Link>
          );
        })}
        <button
          type="button"
          aria-label="Mais opções de navegação"
          aria-expanded={moreOpen}
          aria-controls="mobile-more-navigation"
          onClick={() => setMoreOpen((open) => !open)}
          className={`flex min-h-14 flex-col items-center justify-center gap-1 rounded-xl text-[11px] font-medium transition-colors ${
            moreActive || moreOpen ? "text-primary" : "text-muted-foreground"
          }`}
        >
          <MoreHorizontal aria-hidden="true" className="size-5" />
          <span>Mais</span>
        </button>
      </div>
    </nav>
  );
}
