"use client";

import { useEffect, useState } from "react";
import { useCustomerAccount } from "@/components/accounts/CustomerAccountProvider";
import { getCurrentPixOperations } from "@/lib/currentPixOperations";

type PendingVerification = {
  total: number;
  count: number;
};

// A API não lista os Pix pendentes da conta; como na tela de Segurança,
// soma os Pix desta sessão que a análise de risco segurou para verificação.
export function usePendingVerification(): PendingVerification | null {
  const { account, accountStatus } = useCustomerAccount();
  const [pending, setPending] = useState<
    (PendingVerification & { accountId: string }) | null
  >(null);
  const accountId = accountStatus === "ready" ? account?.id : undefined;

  useEffect(() => {
    if (!accountId) {
      return;
    }

    let active = true;
    void Promise.resolve().then(() => {
      const transfers = getCurrentPixOperations()
        .filter(
          (operation) =>
            operation.accountId.toLowerCase() === accountId.toLowerCase() &&
            operation.pix.status === "AGUARDANDO_VERIFICACAO",
        )
        .map((operation) => operation.pix);

      if (active) {
        setPending({
          accountId,
          count: transfers.length,
          total: transfers.reduce(
            (sum, transfer) =>
              typeof transfer.valor === "number" ? sum + transfer.valor : sum,
            0,
          ),
        });
      }
    });

    return () => {
      active = false;
    };
  }, [accountId]);

  return accountId && pending?.accountId === accountId
    ? { total: pending.total, count: pending.count }
    : null;
}
