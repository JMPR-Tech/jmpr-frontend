import type { ReactNode } from "react";
import { CustomerAccountProvider } from "@/components/accounts/CustomerAccountProvider";
import { SecuritySettingsProvider } from "@/components/accounts/SecuritySettingsProvider";
import { LogoutSync } from "@/components/layout/LogoutSync";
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
        <SecuritySettingsProvider>
          <LogoutSync />
          <MainLayout>{children}</MainLayout>
        </SecuritySettingsProvider>
      </CustomerAccountProvider>
    </PreferencesProvider>
  );
}
