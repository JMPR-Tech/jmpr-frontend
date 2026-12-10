import { Suspense } from "react";
import { connection } from "next/server";
import { SecurityCenter } from "@/features/security/SecurityCenter";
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

  const initialAlerts = createSecurityAlertMocks();

  return <SecurityCenter initialAlerts={initialAlerts} />;
}
