import type { ReactNode } from "react";
import { MainLayout } from "@/components/layout/MainLayout";
import { PreferencesProvider } from "@/components/preferences/PreferencesProvider";

export default function DashboardLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <PreferencesProvider>
      <MainLayout>{children}</MainLayout>
    </PreferencesProvider>
  );
}
