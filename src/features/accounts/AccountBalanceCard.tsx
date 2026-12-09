"use client";

import Link from "next/link";
import { Eye, EyeOff } from "lucide-react";
import { MoneyAmount } from "@/components/preferences/MoneyAmount";
import { usePreferences } from "@/components/preferences/PreferencesProvider";
import { accountMockData } from "@/mocks/accountMockData";

export function AccountBalanceCard() {
  const { hideBalances, setHideBalances } = usePreferences();
  const maskedAccountNumber = `•••• ${accountMockData.account.numeroConta.slice(-4)}`;

  return (
    <section aria-labelledby="account-balance-title">
      <div className="rounded-2xl bg-white p-5 sm:p-7">
        <p className="text-xs font-medium text-muted-foreground">Conta digital</p>
        <h2 id="account-balance-title" className="mt-1 text-lg font-semibold">
          Minha conta
        </h2>

        <p className="mt-4 text-sm font-semibold tracking-wide text-muted-foreground">
          {maskedAccountNumber}
        </p>

        <div className="mt-5 grid grid-cols-2 gap-4 border-t border-black/10 pt-4">
          <div>
            <div className="flex items-center gap-2">
              <p className="text-xs font-medium text-muted-foreground">
                Saldo disponível
              </p>
              <button
                type="button"
                aria-label={hideBalances ? "Exibir saldo" : "Ocultar saldo"}
                aria-pressed={hideBalances}
                onClick={() => setHideBalances((hidden) => !hidden)}
                className="inline-flex size-8 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-[#D9EAE6] hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                {hideBalances ? (
                  <Eye aria-hidden="true" className="size-4" />
                ) : (
                  <EyeOff aria-hidden="true" className="size-4" />
                )}
              </button>
            </div>
            <p className="text-lg font-semibold">
              <MoneyAmount value={accountMockData.account.saldo} />
            </p>
          </div>
          <div>
            <p className="text-xs font-medium text-muted-foreground">
              Aguardando verificação
            </p>
            <p className="mt-1 text-lg font-semibold">
              <MoneyAmount
                value={accountMockData.demonstration.awaitingVerification}
              />
            </p>
          </div>
        </div>

        <Link
          href="/extrato"
          className="mt-5 inline-flex min-h-10 items-center text-sm font-medium text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          Ver extrato
        </Link>
      </div>
    </section>
  );
}
