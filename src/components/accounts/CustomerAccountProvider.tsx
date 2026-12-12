"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { useRouter } from "next/navigation";
import { ApiError, getApiErrorMessage } from "@/lib/api";
import { getCurrentClientId, saveCurrentClientId } from "@/lib/currentClient";
import { buscarSessao } from "@/services/authService";
import { buscarClientePorId } from "@/services/clienteService";
import {
  buscarConta,
  buscarContaDoCliente,
  buscarSaldoConta,
} from "@/services/contaService";
import type { ClienteResponseDTO } from "@/types/cliente";
import type { ContaResponseDTO } from "@/types/conta";

export type ResourceStatus =
  | "loading"
  | "ready"
  | "not-found"
  | "missing-id"
  | "error"
  | "unavailable";

type CustomerAccountData = {
  clientId: string | null;
  customer: ClienteResponseDTO | null;
  customerStatus: ResourceStatus;
  customerError: string | null;
  account: ContaResponseDTO | null;
  accountStatus: ResourceStatus;
  accountError: string | null;
  balance: number | null;
  balanceStatus: ResourceStatus;
  balanceError: string | null;
  refresh: () => void;
};

const CustomerAccountContext = createContext<CustomerAccountData | null>(null);

function getResourceError(
  error: unknown,
  resource: "cliente" | "conta" | "saldo",
) {
  if (error instanceof ApiError && error.status === 404) {
    if (resource === "cliente") {
      return "Cliente não encontrado.";
    }
    return resource === "saldo"
      ? "Saldo não encontrado para esta conta."
      : "Conta não encontrada.";
  }

  return getApiErrorMessage(error);
}

export function CustomerAccountProvider({
  children,
}: {
  children: ReactNode;
}) {
  const router = useRouter();
  const [refreshKey, setRefreshKey] = useState(0);
  const [data, setData] = useState<Omit<CustomerAccountData, "refresh">>({
    clientId: null,
    customer: null,
    customerStatus: "loading",
    customerError: null,
    account: null,
    accountStatus: "loading",
    accountError: null,
    balance: null,
    balanceStatus: "loading",
    balanceError: null,
  });

  useEffect(() => {
    let active = true;
    const storedClientId = getCurrentClientId();
    let resolvedClientId = storedClientId ?? "";

    setData({
      clientId: storedClientId,
      customer: null,
      customerStatus: "loading",
      customerError: null,
      account: null,
      accountStatus: "loading",
      accountError: null,
      balance: null,
      balanceStatus: "loading",
      balanceError: null,
    });

    // A aba guarda o cliente do login; numa aba nova, pergunta ao backend
    // se já existe sessão aberta (cookie do login) antes de mandar ao login.
    async function resolveClientId() {
      if (storedClientId) {
        return storedClientId;
      }

      const sessao = await buscarSessao();
      return sessao?.id && saveCurrentClientId(sessao.id) ? sessao.id : null;
    }

    async function loadCustomer() {
      try {
        const customer = await buscarClientePorId(resolvedClientId);
        if (active) {
          setData((current) => ({
            ...current,
            customer,
            customerStatus: "ready",
          }));
        }
      } catch (error: unknown) {
        if (active) {
          setData((current) => ({
            ...current,
            customerStatus:
              error instanceof ApiError && error.status === 404
                ? "not-found"
                : "error",
            customerError: getResourceError(error, "cliente"),
          }));
        }
      }
    }

    async function loadAccount() {
      let linkedAccount: ContaResponseDTO;
      let accountId: string;
      try {
        linkedAccount = await buscarContaDoCliente(resolvedClientId);
        if (
          linkedAccount.clienteId &&
          linkedAccount.clienteId.toLowerCase() !==
            resolvedClientId.toLowerCase()
        ) {
          throw new ApiError(
            "A conta retornada não está vinculada ao cliente desta sessão.",
          );
        }

        if (!linkedAccount.id) {
          if (active) {
            setData((current) => ({
              ...current,
              account: linkedAccount,
              accountStatus: "ready",
              balanceStatus: "unavailable",
              balanceError: "A API não retornou o identificador da conta.",
            }));
          }
          return;
        }
        accountId = linkedAccount.id;

        const account = await buscarConta(accountId);
        if (
          account.id &&
          account.id.toLowerCase() !== accountId.toLowerCase()
        ) {
          throw new ApiError(
            "A API retornou um identificador diferente para a conta.",
          );
        }
        if (
          account.clienteId &&
          account.clienteId.toLowerCase() !== resolvedClientId.toLowerCase()
        ) {
          throw new ApiError(
            "A conta retornada não está vinculada ao cliente desta sessão.",
          );
        }

        if (active) {
          setData((current) => ({
            ...current,
            account,
            accountStatus: "ready",
          }));
        }
      } catch (error: unknown) {
        if (active) {
          setData((current) => ({
            ...current,
            accountStatus:
              error instanceof ApiError && error.status === 404
                ? "not-found"
                : "error",
            accountError: getResourceError(error, "conta"),
            balanceStatus: "unavailable",
          }));
        }
        return;
      }

      try {
        const balance = await buscarSaldoConta(accountId);
        const availableBalance = balance.saldoDisponivel;
        if (
          balance.contaId &&
          balance.contaId.toLowerCase() !== accountId.toLowerCase()
        ) {
          throw new ApiError(
            "O saldo retornado não corresponde à conta desta sessão.",
          );
        }
        if (typeof availableBalance !== "number") {
          throw new ApiError("A API não retornou um saldo válido.");
        }

        if (active) {
          setData((current) => ({
            ...current,
              balance: availableBalance,
            balanceStatus: "ready",
            balanceError: null,
          }));
        }
      } catch (error: unknown) {
        if (active) {
          setData((current) => ({
            ...current,
            balance: null,
            balanceStatus: "error",
            balanceError: getResourceError(error, "saldo"),
          }));
        }
      }
    }

    async function load() {
      let clientId: string | null;
      try {
        clientId = await resolveClientId();
      } catch (error: unknown) {
        if (active) {
          const message = getApiErrorMessage(error);
          setData((current) => ({
            ...current,
            customerStatus: "error",
            customerError: message,
            accountStatus: "error",
            accountError: message,
            balanceStatus: "unavailable",
          }));
        }
        return;
      }

      if (!active) {
        return;
      }

      if (!clientId) {
        setData((current) => ({
          ...current,
          clientId: null,
          customerStatus: "missing-id",
          accountStatus: "missing-id",
          balanceStatus: "unavailable",
        }));
        // Sem cliente na aba nem sessão no backend: leva ao login.
        router.replace("/login");
        return;
      }

      resolvedClientId = clientId;
      setData((current) => ({ ...current, clientId }));
      void loadCustomer();
      void loadAccount();
    }

    void load();

    return () => {
      active = false;
    };
  }, [refreshKey, router]);

  return (
    <CustomerAccountContext.Provider
      value={{
        ...data,
        refresh: () => setRefreshKey((current) => current + 1),
      }}
    >
      {children}
    </CustomerAccountContext.Provider>
  );
}

export function useCustomerAccount() {
  const data = useContext(CustomerAccountContext);
  if (!data) {
    throw new Error(
      "useCustomerAccount must be used within CustomerAccountProvider",
    );
  }
  return data;
}
