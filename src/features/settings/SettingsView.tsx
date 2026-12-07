"use client";

import { useCallback, useState } from "react";
import { LogOut, Settings } from "lucide-react";
import { Button } from "@/components/ui/button";
import { usePreferences } from "@/components/preferences/PreferencesProvider";
import { SecurityToggle } from "@/features/security/SecurityToggle";
import { SecurityDialog } from "@/features/security/SecurityDialog";
import { ProtectionSchedule } from "@/features/security/ProtectionSchedule";
import { ProtectionSettings } from "@/features/security/ProtectionSettings";
import { accountMockData, type PixKeyType } from "@/mocks/accountMockData";

function getInitials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part.charAt(0))
    .join("")
    .toLocaleUpperCase("pt-BR");
}

function getPixKeyValue(type: PixKeyType) {
  return accountMockData.demonstration.pixKeys.find(
    (key) => key.type === type,
  )?.value;
}

const contactFields = [
  { label: "E-mail", value: getPixKeyValue("E-mail") },
  { label: "CPF", value: getPixKeyValue("CPF") },
  { label: "Telefone", value: getPixKeyValue("Celular") },
].filter(({ value }) => value);

export function SettingsView() {
  const { hideBalances, setHideBalances } = usePreferences();
  const [logoutDialogOpen, setLogoutDialogOpen] = useState(false);
  const [logoutNotice, setLogoutNotice] = useState("");

  const closeLogoutDialog = useCallback(() => {
    setLogoutDialogOpen(false);
  }, []);

  const confirmLogout = useCallback(() => {
    setLogoutDialogOpen(false);
    setLogoutNotice(
      "Esta demonstração não possui autenticação; nenhuma sessão foi encerrada.",
    );
  }, []);

  return (
    <div className="mx-auto w-full max-w-5xl space-y-6 sm:space-y-8">
      <section aria-labelledby="settings-title">
        <p className="text-sm font-medium text-muted-foreground">
          Sua área do cliente
        </p>
        <h1
          id="settings-title"
          className="mt-2 text-2xl font-semibold tracking-tight sm:text-3xl"
        >
          Configurações
        </h1>
        <p className="mt-2 text-sm text-muted-foreground sm:text-base">
          Gerencie seus dados e preferências locais da demonstração.
        </p>
      </section>

      <section aria-labelledby="account-profile-title">
        <h2
          id="account-profile-title"
          className="text-lg font-semibold tracking-tight"
        >
          Dados da conta
        </h2>
        <div className="mt-3 rounded-3xl border border-border bg-white p-5 shadow-sm sm:p-7">
          <div className="flex min-w-0 items-center gap-4">
            <span
              aria-hidden="true"
              className="flex size-14 shrink-0 items-center justify-center rounded-2xl bg-primary/10 text-lg font-semibold text-primary"
            >
              {getInitials(accountMockData.customer.nomeCompleto)}
            </span>
            <div className="min-w-0">
              <p className="text-xs font-medium text-muted-foreground">
                Titular da conta
              </p>
              <h3 className="mt-1 break-words text-base font-semibold sm:text-lg">
                {accountMockData.customer.nomeCompleto}
              </h3>
            </div>
          </div>

          <dl className="mt-5 grid gap-4 border-t border-border pt-5 sm:grid-cols-2">
            <div>
              <dt className="text-xs font-medium text-muted-foreground">
                Agência
              </dt>
              <dd className="mt-1 text-sm font-semibold">
                {accountMockData.demonstration.agency}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-medium text-muted-foreground">
                Número da conta
              </dt>
              <dd className="mt-1 text-sm font-semibold">
                {accountMockData.account.numeroConta}
              </dd>
            </div>
          </dl>

          <dl className="mt-5 grid gap-4 border-t border-border pt-5 sm:grid-cols-3">
            {contactFields.map(({ label, value }) => (
              <div key={label} className="min-w-0">
                <dt className="text-xs font-medium text-muted-foreground">
                  {label}
                </dt>
                <dd className="mt-1 break-words text-sm font-semibold">
                  {value}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section
        aria-label="Proteção e preferências"
        className="space-y-5"
      >
        <ProtectionSettings />
        <ProtectionSchedule />
        <section
          aria-labelledby="preferences-title"
          className="rounded-3xl border border-border bg-white p-5 shadow-sm sm:p-7"
        >
          <div className="flex items-center gap-3">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <Settings aria-hidden="true" className="size-5" />
            </span>
            <h2
              id="preferences-title"
              className="text-lg font-semibold tracking-tight"
            >
              Preferências
            </h2>
          </div>
          <div className="mt-4 border-t border-border pt-4">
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

      <section aria-label="Sair da conta" className="pt-1">
        <Button
          type="button"
          variant="destructive"
          onClick={() => {
            setLogoutNotice("");
            setLogoutDialogOpen(true);
          }}
          className="min-h-12 w-full justify-center rounded-xl sm:justify-start"
        >
          <LogOut aria-hidden="true" />
          Sair da conta
        </Button>
        {logoutNotice ? (
          <p role="status" className="mt-3 text-sm text-muted-foreground">
            {logoutNotice}
          </p>
        ) : null}
      </section>

      {logoutDialogOpen ? (
        <SecurityDialog
          titleId="logout-confirmation-title"
          closeLabel="Fechar confirmação de saída"
          onClose={closeLogoutDialog}
        >
          <div className="flex items-start gap-3 pr-10">
            <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-destructive/10 text-destructive">
              <LogOut aria-hidden="true" className="size-5" />
            </span>
            <div>
              <p className="text-xs font-medium text-muted-foreground">
                Sair da conta
              </p>
              <h2
                id="logout-confirmation-title"
                className="mt-1 text-lg font-semibold tracking-tight"
              >
                Deseja realmente sair?
              </h2>
            </div>
          </div>
          <p className="mt-4 text-sm leading-6 text-muted-foreground">
            Esta ação é apenas demonstrativa. Nenhuma sessão será encerrada.
          </p>
          <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
            <Button
              type="button"
              variant="outline"
              onClick={closeLogoutDialog}
              className="min-h-11 w-full sm:w-auto"
            >
              Cancelar
            </Button>
            <Button
              type="button"
              variant="destructive"
              onClick={confirmLogout}
              className="min-h-11 w-full sm:w-auto"
            >
              Confirmar
            </Button>
          </div>
        </SecurityDialog>
      ) : null}
    </div>
  );
}
