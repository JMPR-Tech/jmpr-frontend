"use client";

import { useState } from "react";
import Link from "next/link";
import { Eye, EyeOff, ShieldCheck, WalletCards } from "lucide-react";
import { MoneyAmount } from "@/components/preferences/MoneyAmount";
import { usePreferences } from "@/components/preferences/PreferencesProvider";
import { useCustomerAccount } from "@/components/accounts/CustomerAccountProvider";
import { DepositDialog } from "@/features/accounts/DepositDialog";
import { usePendingVerification } from "@/hooks/usePendingVerification";

export function AccountBalanceCard() {
  const { hideBalances, setHideBalances } = usePreferences();
  const {
    account,
    accountStatus,
    accountError,
    balance,
    balanceStatus,
    balanceError,
    refresh,
  } = useCustomerAccount();
  const [depositOpen, setDepositOpen] = useState(false);
  const pendingVerification = usePendingVerification();
  const maskedAccountNumber = account?.numeroConta
    ? `•••• ${account.numeroConta.slice(-4)}`
    : null;

  return (
    <section aria-labelledby="account-balance-title">
      <div className="relative isolate overflow-hidden rounded-3xl bg-gradient-to-br from-primary via-[#236f70] to-[#183c3b] p-5 text-white shadow-lg shadow-primary/15 sm:p-8">
        <ShieldCheck
          aria-hidden="true"
          className="pointer-events-none absolute -right-7 -top-8 -z-10 size-48 rotate-12 text-white/[0.07] sm:-right-3 sm:-top-12 sm:size-64"
          strokeWidth={1}
        />
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-sm font-medium text-white/75">Conta digital</p>
            <h2
              id="account-balance-title"
              className="mt-1 text-xl font-semibold tracking-tight sm:text-2xl"
            >
              Minha conta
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
          {maskedAccountNumber ??
            (accountStatus === "loading"
              ? "Carregando dados da conta..."
              : accountStatus === "missing-id"
                ? "Cliente não identificado nesta sessão."
                : accountStatus === "not-found"
                  ? "Nenhuma conta vinculada a este cliente."
                  : accountError ?? "Dados da conta indisponíveis.")}
        </p>

        <div className="mt-5 grid grid-cols-2 gap-4 border-t border-white/15 pt-5">
          <div>
            <div className="flex items-center gap-2">
              <p className="text-xs font-medium text-white/70">
                Saldo disponível
              </p>
              <button
                type="button"
                aria-label={hideBalances ? "Exibir saldo" : "Ocultar saldo"}
                aria-pressed={hideBalances}
                onClick={() => setHideBalances((hidden) => !hidden)}
                className="inline-flex size-8 items-center justify-center rounded-lg text-white/80 transition-colors hover:bg-white/10 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
              >
                {hideBalances ? (
                  <Eye aria-hidden="true" className="size-4" />
                ) : (
                  <EyeOff aria-hidden="true" className="size-4" />
                )}
              </button>
            </div>
            <p
              className="text-lg font-semibold sm:text-2xl"
              role={
                balanceStatus === "loading" ||
                balanceStatus === "ready"
                  ? "status"
                  : undefined
              }
            >
              {balanceStatus === "ready" && balance !== null ? (
                <MoneyAmount value={balance} />
              ) : balanceStatus === "loading" ? (
                "Carregando saldo..."
              ) : (
                "Saldo indisponível"
              )}
            </p>
            {balanceError ? (
              <p className="mt-1 text-xs text-white/75">{balanceError}</p>
            ) : null}
          </div>
          <div>
            <p className="text-xs font-medium text-white/70">
              Aguardando verificação
            </p>
            <p className="mt-1 text-lg font-semibold sm:text-2xl">
              {pendingVerification ? (
                <MoneyAmount value={pendingVerification.total} />
              ) : (
                "—"
              )}
            </p>
            <p className="mt-1 text-xs text-white/70">Pix desta sessão</p>
          </div>
        </div>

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

        <div className="mt-5 flex flex-wrap gap-3">
          <Link
            href="/extrato"
            className="inline-flex min-h-10 items-center justify-center rounded-xl bg-white px-4 text-sm font-semibold text-primary transition-colors hover:bg-white/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-primary"
          >
            Ver extrato
          </Link>
          <button
            type="button"
            onClick={() => setDepositOpen(true)}
            disabled={accountStatus !== "ready"}
            className="inline-flex min-h-10 items-center justify-center rounded-xl bg-white px-4 text-sm font-semibold text-primary transition-colors hover:bg-white/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-primary disabled:cursor-not-allowed disabled:opacity-60"
          >
            Depositar
          </button>
        </div>
      </div>
      {depositOpen ? (
        <DepositDialog onClose={() => setDepositOpen(false)} />
      ) : null}
    </section>
  );
}
