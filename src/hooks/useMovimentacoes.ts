"use client";

import { useEffect, useState } from "react";
import { useCustomerAccount } from "@/components/accounts/CustomerAccountProvider";
import { getApiErrorMessage } from "@/lib/api";
import { listarMovimentacoes } from "@/services/movimentacaoService";
import type { Movimentacao } from "@/types/movimentacao";

type MovimentacoesStatus =
  | "loading"
  | "ready"
  | "account-unidentified"
  | "account-unavailable"
  | "error";

type MovimentacoesRequestState = {
  key: string;
  movimentacoes: Movimentacao[];
  status: "ready" | "error";
  error: string | null;
};

export function useMovimentacoes(
  dataInicio?: string,
  dataFim?: string,
  enabled = true,
) {
  const { account, accountError, accountStatus } = useCustomerAccount();
  const [refreshKey, setRefreshKey] = useState(0);
  const [requestState, setRequestState] =
    useState<MovimentacoesRequestState | null>(null);
  const requestKey = JSON.stringify([
    account?.id,
    accountStatus,
    dataInicio,
    dataFim,
    enabled,
    refreshKey,
  ]);

  useEffect(() => {
    let active = true;

    if (!enabled || accountStatus !== "ready" || !account?.id) {
      return () => {
        active = false;
      };
    }

    void listarMovimentacoes({
      contaId: account.id,
      dataInicio,
      dataFim,
    })
      .then((items) => {
        if (active) {
          setRequestState({
            key: requestKey,
            movimentacoes: items,
            status: "ready",
            error: null,
          });
        }
      })
      .catch((requestError: unknown) => {
        if (active) {
          setRequestState({
            key: requestKey,
            movimentacoes: [],
            status: "error",
            error: getApiErrorMessage(requestError),
          });
        }
      });

    return () => {
      active = false;
    };
  }, [
    account?.id,
    accountError,
    accountStatus,
    dataFim,
    dataInicio,
    enabled,
    requestKey,
    refreshKey,
  ]);

  const currentRequest =
    requestState?.key === requestKey ? requestState : null;
  const status: MovimentacoesStatus = !enabled
    ? "ready"
    : accountStatus === "loading"
      ? "loading"
      : accountStatus === "missing-id"
        ? "account-unidentified"
        : accountStatus !== "ready" || !account?.id
          ? "account-unavailable"
          : currentRequest?.status ?? "loading";
  const error =
    status === "account-unavailable"
      ? accountError ?? "A conta não está disponível."
      : currentRequest?.error ?? null;

  return {
    accountId: account?.id ?? null,
    error,
    movimentacoes: currentRequest?.movimentacoes ?? [],
    refresh: () => setRefreshKey((current) => current + 1),
    status,
  };
}
