"use client";

import { Eye, EyeOff } from "lucide-react";
import { MoneyAmount } from "@/components/preferences/MoneyAmount";
import { usePreferences } from "@/components/preferences/PreferencesProvider";
import type { ResourceStatus } from "@/components/accounts/CustomerAccountProvider";

type DashboardAccountBalancesProps = {
  availableBalance: number | null;
  balanceStatus: ResourceStatus;
  balanceError: string | null;
  awaitingVerification: number | null;
};

export function DashboardAccountBalances({
  availableBalance,
  balanceStatus,
  balanceError,
  awaitingVerification,
}: DashboardAccountBalancesProps) {
  const { hideBalances, setHideBalances } = usePreferences();

  return (
    <div className="mt-5 grid grid-cols-1 gap-4 border-t border-white/15 pt-5 sm:grid-cols-2">
      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-2">
          <p className="text-xs font-medium text-white/70">Saldo disponível</p>
          <button
            type="button"
            aria-label={hideBalances ? "Exibir saldo" : "Ocultar saldo"}
            aria-pressed={hideBalances}
            onClick={() => setHideBalances((hidden) => !hidden)}
            className="inline-flex size-8 shrink-0 items-center justify-center rounded-lg text-white/80 transition-colors hover:bg-white/10 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
          >
            {hideBalances ? (
              <Eye aria-hidden="true" className="size-4" />
            ) : (
              <EyeOff aria-hidden="true" className="size-4" />
            )}
          </button>
        </div>
        <p
          className="mt-1 text-lg font-semibold sm:text-2xl"
          role={
            balanceStatus === "loading" || balanceStatus === "ready"
              ? "status"
              : undefined
          }
        >
          {balanceStatus === "ready" && availableBalance !== null ? (
            <MoneyAmount value={availableBalance} />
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
      <div className="min-w-0">
        <p className="text-xs font-medium text-white/70">
          Aguardando verificação
        </p>
        <p className="mt-1 text-lg font-semibold sm:text-2xl">
          {awaitingVerification === null ? (
            "—"
          ) : (
            <MoneyAmount value={awaitingVerification} />
          )}
        </p>
        <p className="mt-1 text-xs text-white/70">Pix desta sessão</p>
      </div>
    </div>
  );
}
