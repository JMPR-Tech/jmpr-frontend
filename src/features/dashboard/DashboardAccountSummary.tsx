"use client";

import { WalletCards } from "lucide-react";
import { useCustomerAccount } from "@/components/accounts/CustomerAccountProvider";
import { DashboardAccountBalances } from "@/features/dashboard/DashboardAccountBalances";
import { usePendingVerification } from "@/hooks/usePendingVerification";

export function DashboardAccountSummary() {
  const {
    account,
    accountStatus,
    accountError,
    balance,
    balanceStatus,
    balanceError,
    refresh,
  } = useCustomerAccount();
  const pendingVerification = usePendingVerification();

  const accountMessage =
    accountStatus === "loading"
      ? "Carregando dados da conta..."
      : accountStatus === "missing-id"
        ? "Cliente não identificado nesta sessão."
        : accountStatus === "not-found"
          ? "Nenhuma conta vinculada a este cliente."
          : accountError ?? "Dados da conta indisponíveis.";

  return (
    <section aria-labelledby="account-card-title">
      <div className="overflow-hidden rounded-3xl bg-gradient-to-br from-primary to-[#183c3b] p-5 text-primary-foreground shadow-lg shadow-primary/15 sm:p-8">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-sm font-medium text-white/75">
              Sua conta digital
            </p>
            <h2
              id="account-card-title"
              className="mt-1 text-xl font-semibold tracking-tight sm:text-2xl"
            >
              Conta Jumper Guard
            </h2>
          </div>
          <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-white/10 sm:size-12">
            <WalletCards aria-hidden="true" className="size-6" />
          </span>
        </div>

        <p
          className="mt-5 text-sm font-semibold tracking-[0.12em] text-white/85"
          role={accountStatus === "loading" ? "status" : undefined}
        >
          {account?.numeroConta
            ? `•••• ${account.numeroConta.slice(-4)}`
            : accountMessage}
        </p>

        <DashboardAccountBalances
          availableBalance={balance}
          balanceStatus={balanceStatus}
          balanceError={balanceError}
          awaitingVerification={pendingVerification?.total ?? null}
        />

        {(accountStatus === "error" || balanceStatus === "error") && (
          <div className="mt-4">
            <p role="alert" className="text-sm text-white/85">
              {accountError ?? balanceError}
            </p>
            <button
              type="button"
              onClick={refresh}
              className="mt-2 min-h-9 rounded-lg px-2 text-sm font-semibold underline underline-offset-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
            >
              Tentar novamente
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
