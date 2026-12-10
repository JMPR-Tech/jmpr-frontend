import type { ReactNode } from "react";
import { CustomerAccountProvider } from "@/components/accounts/CustomerAccountProvider";
import { MainLayout } from "@/components/layout/MainLayout";
import { PreferencesProvider } from "@/components/preferences/PreferencesProvider";

export default function DashboardLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <PreferencesProvider>
      <CustomerAccountProvider>
        <MainLayout>{children}</MainLayout>
      </CustomerAccountProvider>
    </PreferencesProvider>
  );
}
