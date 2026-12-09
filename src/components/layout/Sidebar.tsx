"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronLeft, ChevronRight, ShieldCheck } from "lucide-react";
import { Brand } from "@/components/layout/Brand";
import {
  allNavigation,
  isNavigationItemActive,
} from "@/components/layout/navigation";
import { useSidebarPreference } from "@/components/layout/useSidebarPreference";

function NavigationLinks() {
  const pathname = usePathname();

  return (
    <nav
      id="sidebar-navigation"
      aria-label="Navegação principal"
      className="flex-1 space-y-1"
    >
      {allNavigation.map(({ href, label, icon: Icon }) => {
        const active = isNavigationItemActive(pathname, href);
        const className = `group flex min-h-11 items-center gap-3 rounded-xl px-3.5 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring group-data-[sidebar-mode=compact]/sidebar:justify-center group-data-[sidebar-mode=compact]/sidebar:px-0 ${
          active
            ? "bg-primary/10 text-primary"
            : "text-muted-foreground hover:bg-surface hover:text-foreground"
        }`;
        const content = (
          <>
            <Icon aria-hidden="true" className="size-5 shrink-0" />
            <span className="truncate group-data-[sidebar-mode=compact]/sidebar:hidden">
              {label}
            </span>
          </>
        );

        return href ? (
          <Link
            key={label}
            href={href}
            aria-label={label}
            aria-current={active ? "page" : undefined}
            title={label}
            className={className}
          >
            {content}
          </Link>
        ) : (
          <span
            key={label}
            aria-label={label}
            aria-disabled="true"
            title={label}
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
  const { isExpanded, toggle } = useSidebarPreference();

  return (
    <aside className="group/sidebar fixed inset-y-0 left-0 z-40 hidden w-64 flex-col bg-white px-5 py-6 transition-[width] duration-200 motion-reduce:transition-none print:hidden md:flex md:group-data-[sidebar-mode=compact]/sidebar:w-16 md:group-data-[sidebar-mode=compact]/sidebar:px-2">
      <div className="mb-10 flex items-center justify-between group-data-[sidebar-mode=compact]/sidebar:mb-8 group-data-[sidebar-mode=compact]/sidebar:flex-col group-data-[sidebar-mode=compact]/sidebar:justify-start group-data-[sidebar-mode=compact]/sidebar:gap-4">
        <Link
          href="/dashboard"
          aria-label="Jumper Guard - início"
          title="Jumper Guard - início"
          className="min-h-10 shrink-0"
        >
          <span className="group-data-[sidebar-mode=compact]/sidebar:hidden">
            <Brand />
          </span>
          <span
            aria-hidden="true"
            className="hidden size-10 items-center justify-center rounded-xl bg-primary text-primary-foreground group-data-[sidebar-mode=compact]/sidebar:flex"
          >
            <ShieldCheck className="size-5" strokeWidth={2.2} />
          </span>
        </Link>
        <button
          type="button"
          aria-label={isExpanded ? "Recolher menu" : "Expandir menu"}
          aria-expanded={isExpanded}
          aria-controls="sidebar-navigation"
          title={isExpanded ? "Recolher menu" : "Expandir menu"}
          onClick={toggle}
          className="inline-flex size-10 shrink-0 items-center justify-center rounded-xl text-muted-foreground transition-colors hover:bg-surface hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          {isExpanded ? (
            <ChevronLeft aria-hidden="true" className="size-5" />
          ) : (
            <ChevronRight aria-hidden="true" className="size-5" />
          )}
        </button>
      </div>
      <NavigationLinks />
    </aside>
  );
}
