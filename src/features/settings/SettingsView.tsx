"use client";

import { useCallback, useState } from "react";
import { LogOut, Settings } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useCustomerAccount } from "@/components/accounts/CustomerAccountProvider";
import { usePreferences } from "@/components/preferences/PreferencesProvider";
import { SecurityToggle } from "@/features/security/SecurityToggle";
import { SecurityDialog } from "@/features/security/SecurityDialog";
import { ProtectionSchedule } from "@/features/security/ProtectionSchedule";
import { ProtectionSettings } from "@/features/security/ProtectionSettings";

function getInitials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part.charAt(0))
    .join("")
    .toLocaleUpperCase("pt-BR");
}

export function SettingsView() {
  const { hideBalances, setHideBalances } = usePreferences();
  const {
    customer,
    customerStatus,
    customerError,
    account,
    accountStatus,
    accountError,
    refresh,
  } = useCustomerAccount();
  const [logoutDialogOpen, setLogoutDialogOpen] = useState(false);
  const [logoutNotice, setLogoutNotice] = useState("");
  const customerName =
    customer?.nomeCompleto ??
    (customerStatus === "loading"
      ? "Carregando dados..."
      : customerStatus === "missing-id"
        ? "Cliente não identificado"
        : "Dados indisponíveis");
  const accountNumber =
    account?.numeroConta ??
    (accountStatus === "loading"
      ? "Carregando dados..."
      : accountStatus === "not-found"
        ? "Conta não encontrada"
        : "Não informada pela API");
  const contactFields = [
    { label: "E-mail", value: customer?.email ?? "Não informado pela API" },
    { label: "CPF", value: customer?.cpf ?? "Não informado pela API" },
    {
      label: "Telefone",
      value: customer?.telefone ?? "Não informado pela API",
    },
  ];

  const closeLogoutDialog = useCallback(() => {
    setLogoutDialogOpen(false);
  }, []);

  const confirmLogout = useCallback(() => {
    setLogoutDialogOpen(false);
    setLogoutNotice(
      "Não possui autenticação; nenhuma sessão foi encerrada.",
    );
  }, []);

  return (
    <div className="mx-auto w-full max-w-5xl space-y-6 sm:space-y-8">
      <section aria-labelledby="settings-title">
        <p className="mt-2 text-sm text-muted-foreground sm:text-base">
          Deixe o Jumper Guard do seu jeito e configure sua experiência de
          segurança.
        </p>
      </section>

      <section aria-labelledby="account-profile-title">
        <h2
          id="account-profile-title"
          className="text-lg font-semibold tracking-tight"
        >
          Dados da conta
        </h2>
        {customerStatus === "missing-id" ? (
          <p
            role="status"
            className="mt-3 rounded-xl border border-border bg-white px-4 py-3 text-sm text-muted-foreground"
          >
            Não há um cliente identificado nesta sessão. Os dados pessoais não
            foram carregados.
          </p>
        ) : null}
        {customerStatus === "not-found" ||
        customerStatus === "error" ||
        accountStatus === "error" ? (
          <div
            role="alert"
            className="mt-3 rounded-xl border border-destructive/20 bg-white px-4 py-3 text-sm text-destructive"
          >
            {customerError ?? accountError}
            <button
              type="button"
              onClick={refresh}
              className="ml-3 min-h-9 font-semibold underline underline-offset-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              Tentar novamente
            </button>
          </div>
        ) : null}
        {accountStatus === "not-found" ? (
          <p
            role="status"
            className="mt-3 rounded-xl border border-border bg-white px-4 py-3 text-sm text-muted-foreground"
          >
            Não foi encontrada uma conta vinculada a este cliente.
          </p>
        ) : null}
        <div className="mt-3 rounded-3xl border border-border bg-white p-5 shadow-sm sm:p-7">
          <div className="flex min-w-0 items-center gap-4">
            <span
              aria-hidden="true"
              className="flex size-14 shrink-0 items-center justify-center rounded-2xl bg-primary/10 text-lg font-semibold text-primary"
            >
              {customer?.nomeCompleto
                ? getInitials(customer.nomeCompleto)
                : "—"}
            </span>
            <div className="min-w-0">
              <p className="text-xs font-medium text-muted-foreground">
                Titular da conta
              </p>
              <h3 className="mt-1 break-words text-base font-semibold sm:text-lg">
                {customerName}
              </h3>
            </div>
          </div>

          <dl className="mt-5 grid gap-4 border-t border-border pt-5 sm:grid-cols-2">
            <div>
              <dt className="text-xs font-medium text-muted-foreground">
                Agência
              </dt>
              <dd className="mt-1 text-sm font-semibold">
                Não informada pela API
              </dd>
            </div>
            <div>
              <dt className="text-xs font-medium text-muted-foreground">
                Número da conta
              </dt>
              <dd className="mt-1 text-sm font-semibold">
                {accountNumber}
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
              description={
                hideBalances
                  ? "Toque para exibir seu saldo."
                  : "Toque para ocultar seu saldo."
              }
              checked={hideBalances}
              onChange={setHideBalances}
            />
          </div>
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
