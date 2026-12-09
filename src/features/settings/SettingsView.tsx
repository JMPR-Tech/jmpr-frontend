"use client";

import { usePreferences } from "@/components/preferences/PreferencesProvider";
import { SecurityToggle } from "@/features/security/SecurityToggle";
import { ProtectionSchedule } from "@/features/security/ProtectionSchedule";
import { ProtectionSettings } from "@/features/security/ProtectionSettings";

export function SettingsView() {
  const { hideBalances, setHideBalances } = usePreferences();

  return (
    <div className="mx-auto w-full max-w-5xl space-y-6">
      <section aria-labelledby="settings-title">
        <h1
          id="settings-title"
          className="text-2xl font-semibold tracking-tight"
        >
          Configurações
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Ajuste as proteções e preferências locais da demonstração.
        </p>
      </section>

      <section
        aria-label="Proteção e preferências"
        className="space-y-4"
      >
        <ProtectionSettings />
        <ProtectionSchedule />
        <section
          aria-labelledby="preferences-title"
          className="rounded-2xl bg-white p-5 sm:p-6"
        >
          <h2 id="preferences-title" className="text-lg font-semibold">
            Preferências
          </h2>
          <div className="mt-4 border-t border-black/10 pt-4">
            <SecurityToggle
              id="settings-hide-balances"
              label="Ocultar saldo"
              description="Esconder valores nas telas da conta."
              checked={hideBalances}
              onChange={setHideBalances}
            />
          </div>
          <p className="mt-1 text-xs leading-5 text-muted-foreground">
            As preferências são mantidas durante a navegação nesta sessão e não
            se conectam a um serviço real.
          </p>
        </section>
      </section>

    </div>
  );
}
