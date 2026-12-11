"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { ApiError, getApiErrorMessage } from "@/lib/api";
import { getCurrentClientId } from "@/lib/currentClient";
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
    const clientId = getCurrentClientId();

    setData({
      clientId,
      customer: null,
      customerStatus: clientId ? "loading" : "missing-id",
      customerError: null,
      account: null,
      accountStatus: clientId ? "loading" : "missing-id",
      accountError: null,
      balance: null,
      balanceStatus: clientId ? "loading" : "unavailable",
      balanceError: null,
    });

    if (!clientId) {
      return () => {
        active = false;
      };
    }
    const resolvedClientId = clientId;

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

    void loadCustomer();
    void loadAccount();

    return () => {
      active = false;
    };
  }, [refreshKey]);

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
