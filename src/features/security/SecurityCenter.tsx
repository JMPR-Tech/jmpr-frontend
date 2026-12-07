"use client";

import { useCallback, useState } from "react";
import { ProtectionSchedule } from "@/features/security/ProtectionSchedule";
import { ProtectionSettings } from "@/features/security/ProtectionSettings";
import { PendingVerifications } from "@/features/security/PendingVerifications";
import { PixConfirmationDialog } from "@/features/security/PixConfirmationDialog";
import { SecurityAlertDetailsModal } from "@/features/security/SecurityAlertDetailsModal";
import { SecurityAlerts } from "@/features/security/SecurityAlerts";
import { SecurityGuidance } from "@/features/security/SecurityGuidance";
import type { PixRecentTransfer } from "@/mocks/pixMockData";
import type {
  SecurityAlertMock,
  SecurityResolution,
} from "@/mocks/securityMockData";

type SecurityCenterProps = {
  initialPendingTransfers: PixRecentTransfer[];
  initialAlerts: SecurityAlertMock[];
};

function sortAlerts(alerts: SecurityAlertMock[]) {
  return [...alerts].sort(
    (first, second) =>
      new Date(second.dataHora).getTime() -
      new Date(first.dataHora).getTime(),
  );
}

export function SecurityCenter({
  initialPendingTransfers,
  initialAlerts,
}: SecurityCenterProps) {
  const [pendingTransfers, setPendingTransfers] = useState(
    initialPendingTransfers,
  );
  const [relatedTransfers, setRelatedTransfers] = useState(
    initialPendingTransfers,
  );
  const [alerts, setAlerts] = useState(initialAlerts);
  const [selectedAlertId, setSelectedAlertId] = useState<string | null>(null);
  const [selectedTransferId, setSelectedTransferId] = useState<string | null>(
    null,
  );

  const selectedAlert =
    alerts.find((alert) => alert.id === selectedAlertId) ?? null;
  const selectedAlertTransfer = selectedAlert?.transactionId
    ? relatedTransfers.find(
        (transfer) => transfer.id === selectedAlert.transactionId,
      ) ?? null
    : null;
  const selectedTransfer =
    pendingTransfers.find((transfer) => transfer.id === selectedTransferId) ??
    null;

  const closeAlertDialog = useCallback(() => {
    setSelectedAlertId(null);
  }, []);

  const closeConfirmationDialog = useCallback(() => {
    setSelectedTransferId(null);
  }, []);

  const resolveTransfer = useCallback(
    (transfer: PixRecentTransfer, resolution: Exclude<SecurityResolution, null>) => {
      const resolvedAt = new Date().toISOString();
      const wasCancelled = resolution === "CANCELADA";
      const resolvedAlert: SecurityAlertMock = {
        id: `alerta-${transfer.id}`,
        type: "PIX_PAUSE",
        title: wasCancelled
          ? "Transferência cancelada após alerta"
          : "Pix concluído após verificação",
        description: wasCancelled
          ? `A solicitação demonstrativa para ${transfer.destinatarioNome} foi cancelada durante a revisão. Nenhum saldo foi movimentado.`
          : `O Pix demonstrativo para ${transfer.destinatarioNome} foi marcado como concluído após confirmação final. Nenhum saldo real foi alterado.`,
        dataHora: resolvedAt,
        status: "RESOLVIDO",
        transactionId: transfer.id,
        resolution,
      };

      setPendingTransfers((currentTransfers) =>
        currentTransfers.filter((current) => current.id !== transfer.id),
      );
      if (!wasCancelled) {
        setRelatedTransfers((currentTransfers) =>
          currentTransfers.map((current) =>
            current.id === transfer.id
              ? {
                  ...current,
                  status: "CONCLUIDA",
                  dataHoraConfirmacao: resolvedAt,
                }
              : current,
          ),
        );
      }
      setAlerts((currentAlerts) => {
        const hasMatchingAlert = currentAlerts.some(
          (alert) => alert.transactionId === transfer.id,
        );
        const nextAlerts = hasMatchingAlert
          ? currentAlerts.map((alert) =>
              alert.transactionId === transfer.id ? resolvedAlert : alert,
            )
          : [...currentAlerts, resolvedAlert];

        return sortAlerts(nextAlerts);
      });
    },
    [],
  );

  const confirmSelectedTransfer = useCallback(() => {
    if (!selectedTransfer) {
      return;
    }

    resolveTransfer(selectedTransfer, "CONCLUIDA");
    setSelectedTransferId(null);
  }, [resolveTransfer, selectedTransfer]);

  return (
    <div className="mx-auto w-full max-w-5xl space-y-6 sm:space-y-8">
      <section aria-labelledby="security-center-title">
        <p className="text-sm font-medium text-muted-foreground">
          Sua área do cliente
        </p>
        <h1
          id="security-center-title"
          className="mt-2 text-2xl font-semibold tracking-tight sm:text-3xl"
        >
          Central de Segurança
        </h1>
        <p className="mt-2 text-sm text-muted-foreground sm:text-base">
          Gerencie suas proteções e revise alertas demonstrativos.
        </p>
        <p className="mt-1 text-xs text-muted-foreground">
          Configurações e transações exibidas nesta tela são locais e simuladas.
        </p>
      </section>

      <ProtectionSettings />
      <ProtectionSchedule />
      <PendingVerifications
        transfers={pendingTransfers}
        onCancel={(transfer) => resolveTransfer(transfer, "CANCELADA")}
        onProceed={(transfer) => setSelectedTransferId(transfer.id)}
      />
      <SecurityAlerts
        alerts={alerts}
        onView={(alert) => setSelectedAlertId(alert.id)}
      />
      <SecurityGuidance />

      {selectedAlert ? (
        <SecurityAlertDetailsModal
          alert={selectedAlert}
          transfer={selectedAlertTransfer}
          onClose={closeAlertDialog}
        />
      ) : null}
      {selectedTransfer ? (
        <PixConfirmationDialog
          transfer={selectedTransfer}
          onClose={closeConfirmationDialog}
          onConfirm={confirmSelectedTransfer}
        />
      ) : null}
    </div>
  );
}
