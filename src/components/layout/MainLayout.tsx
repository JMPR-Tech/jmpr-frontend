import type { ReactNode } from "react";
import { Header } from "@/components/layout/Header";
import { MobileNavigation } from "@/components/layout/MobileNavigation";
import { Sidebar } from "@/components/layout/Sidebar";

export function MainLayout({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-svh bg-background">
      <Sidebar />
      <div className="min-h-svh lg:pl-64">
        <Header />
        <main
          id="main-content"
          className="mx-auto w-full max-w-[1600px] px-4 pb-32 pt-6 sm:px-6 lg:px-8 lg:py-8"
        >
          {children}
        </main>
      </div>
      <MobileNavigation />
    </div>
  );
}
