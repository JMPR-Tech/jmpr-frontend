"use client";

import { useCallback, useEffect, useState } from "react";
import type { ResourceStatus } from "@/components/accounts/CustomerAccountProvider";
import { getApiErrorMessage } from "@/lib/api";
import { buscarAvisosHorario } from "@/services/pixService";
import type { PixResponseDTO } from "@/types/pix";

export type AvisosHorarioState = {
  status: "idle" | "loading" | "ready" | "error";
  warnings: PixResponseDTO[];
  error: string | null;
  retry: () => void;
};

type LoadedState = {
  key: string;
  status: "ready" | "error";
  warnings: PixResponseDTO[];
  error: string | null;
};

// Pix feitos fora do horário de proteção, guardados pela API em qualquer
// status. Usado nos avisos de horário e no histórico de segurança.
export function useAvisosHorario(
  accountId: string | undefined,
  accountStatus: ResourceStatus,
): AvisosHorarioState {
  const [refreshKey, setRefreshKey] = useState(0);
  const [loaded, setLoaded] = useState<LoadedState | null>(null);
  const enabled = accountStatus === "ready" && Boolean(accountId);
  const requestKey = `${accountId ?? ""}:${refreshKey}`;

  useEffect(() => {
    if (!enabled || !accountId) {
      return;
    }

    let active = true;
    void Promise.resolve()
      .then(() => buscarAvisosHorario(accountId))
      .then((warnings) => {
        if (!Array.isArray(warnings)) {
          throw new Error("A API retornou avisos em formato inválido.");
        }
        const accountWarnings = warnings.filter(
          (warning) =>
            !warning.contaOrigemId ||
            warning.contaOrigemId.toLowerCase() === accountId.toLowerCase(),
        );
        if (active) {
          setLoaded({
            key: requestKey,
            status: "ready",
            warnings: accountWarnings,
            error: null,
          });
        }
      })
      .catch((error: unknown) => {
        if (active) {
          setLoaded({
            key: requestKey,
            status: "error",
            warnings: [],
            error: getApiErrorMessage(error),
          });
        }
      });

    return () => {
      active = false;
    };
  }, [accountId, enabled, requestKey]);

  const retry = useCallback(() => setRefreshKey((current) => current + 1), []);

  if (!enabled) {
    return { status: "idle", warnings: [], error: null, retry };
  }
  if (loaded?.key !== requestKey) {
    return { status: "loading", warnings: [], error: null, retry };
  }
  return {
    status: loaded.status,
    warnings: loaded.warnings,
    error: loaded.error,
    retry,
  };
}
