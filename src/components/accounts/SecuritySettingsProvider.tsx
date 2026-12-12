"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { useCustomerAccount } from "@/components/accounts/CustomerAccountProvider";
import { getApiErrorMessage } from "@/lib/api";
import {
  atualizarConfiguracaoSeguranca,
  buscarConfiguracaoSeguranca,
} from "@/services/contaService";
import type { ConfiguracaoSegurancaResponseDTO } from "@/types/conta";

export type ProtectionSchedulePreference = {
  startTime: string;
  endTime: string;
};

export type SecuritySettingsStatus = "loading" | "ready" | "unavailable" | "error";

// Horário sugerido enquanto a conta ainda não tem um horário salvo.
const DEFAULT_PROTECTION_SCHEDULE: ProtectionSchedulePreference = {
  startTime: "22:00",
  endTime: "06:00",
};

type SecuritySettingsUpdate = {
  modoProtecaoAtivo?: boolean;
  protectionSchedule?: ProtectionSchedulePreference;
};

type SecuritySettingsValue = {
  status: SecuritySettingsStatus;
  error: string | null;
  modoProtecaoAtivo: boolean;
  protectionSchedule: ProtectionSchedulePreference;
  hasSavedSchedule: boolean;
  saveSecuritySettings: (update: SecuritySettingsUpdate) => Promise<void>;
};

type SecuritySettingsState = {
  status: SecuritySettingsStatus;
  error: string | null;
  modoProtecaoAtivo: boolean;
  savedSchedule: ProtectionSchedulePreference | null;
};

const SecuritySettingsContext = createContext<SecuritySettingsValue | null>(
  null,
);

// A API devolve "22:00:00"; o campo de horário trabalha com "22:00".
function toTimeInput(value: string | null | undefined) {
  return value ? value.slice(0, 5) : "";
}

function toState(
  response: ConfiguracaoSegurancaResponseDTO,
): SecuritySettingsState {
  const startTime = toTimeInput(response.horarioProtecaoInicio);
  const endTime = toTimeInput(response.horarioProtecaoFim);

  return {
    status: "ready",
    error: null,
    modoProtecaoAtivo: Boolean(response.modoProtecaoAtivo),
    savedSchedule: startTime && endTime ? { startTime, endTime } : null,
  };
}

export function SecuritySettingsProvider({
  children,
}: {
  children: ReactNode;
}) {
  const { account, accountStatus } = useCustomerAccount();
  const accountId = accountStatus === "ready" ? (account?.id ?? null) : null;
  const [state, setState] = useState<SecuritySettingsState>({
    status: "loading",
    error: null,
    modoProtecaoAtivo: false,
    savedSchedule: null,
  });

  useEffect(() => {
    if (!accountId) {
      return;
    }

    let active = true;
    buscarConfiguracaoSeguranca(accountId)
      .then((response) => {
        if (active) {
          setState(toState(response));
        }
      })
      .catch((error: unknown) => {
        if (active) {
          setState((current) => ({
            ...current,
            status: "error",
            error: getApiErrorMessage(error),
          }));
        }
      });

    return () => {
      active = false;
    };
  }, [accountId]);

  const protectionSchedule = state.savedSchedule ?? DEFAULT_PROTECTION_SCHEDULE;

  const saveSecuritySettings = useCallback(
    async (update: SecuritySettingsUpdate) => {
      if (!accountId) {
        throw new Error("Conta indisponível para salvar a configuração.");
      }

      const schedule = update.protectionSchedule ?? protectionSchedule;
      const response = await atualizarConfiguracaoSeguranca(accountId, {
        modoProtecaoAtivo: update.modoProtecaoAtivo ?? state.modoProtecaoAtivo,
        horarioProtecaoInicio: schedule.startTime || null,
        horarioProtecaoFim: schedule.endTime || null,
      });
      setState(toState(response));
    },
    [accountId, protectionSchedule, state.modoProtecaoAtivo],
  );

  // Sem conta pronta, não há o que carregar: a tela mostra o motivo.
  const status: SecuritySettingsStatus =
    accountStatus === "loading"
      ? "loading"
      : !accountId
        ? "unavailable"
        : state.status;

  return (
    <SecuritySettingsContext.Provider
      value={{
        status,
        error: state.error,
        modoProtecaoAtivo: state.modoProtecaoAtivo,
        protectionSchedule,
        hasSavedSchedule: state.savedSchedule !== null,
        saveSecuritySettings,
      }}
    >
      {children}
    </SecuritySettingsContext.Provider>
  );
}

export function useSecuritySettings() {
  const settings = useContext(SecuritySettingsContext);

  if (!settings) {
    throw new Error(
      "useSecuritySettings must be used within SecuritySettingsProvider",
    );
  }

  return settings;
}
