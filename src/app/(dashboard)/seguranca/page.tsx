import { Suspense } from "react";
import { connection } from "next/server";
import { SecurityCenter } from "@/features/security/SecurityCenter";
import { createPixRecentTransfers, pixMockData } from "@/mocks/pixMockData";
import { createSecurityAlertMocks } from "@/mocks/securityMockData";

export default function SegurancaPage() {
  return (
    <Suspense
      fallback={
        <p role="status" className="text-sm text-muted-foreground">
          Carregando central de segurança...
        </p>
      }
    >
      <CurrentSecurityCenter />
    </Suspense>
  );
}

async function CurrentSecurityCenter() {
  await connection();

  const recentTransfers = createPixRecentTransfers();
  const pendingTransfers = recentTransfers
    .filter(
      (transfer) =>
        transfer.status === "AGUARDANDO_CONFIRMACAO" &&
        transfer.valor >= pixMockData.risk.highRiskAmountThreshold,
    )
    .map((transfer) => ({
      ...transfer,
      status: "AGUARDANDO_VERIFICACAO" as const,
      dataHoraConfirmacao: null,
    }));
  const initialAlerts = createSecurityAlertMocks(
    new Date(),
    pendingTransfers,
  );

  return (
    <SecurityCenter
      initialPendingTransfers={pendingTransfers}
      initialAlerts={initialAlerts}
    />
  );
}
