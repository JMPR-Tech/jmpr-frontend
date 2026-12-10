"use client";

import {
  useCallback,
  useMemo,
  useReducer,
  useState,
  useSyncExternalStore,
} from "react";
import { PendingVerifications } from "@/features/security/PendingVerifications";
import {
  PixConfirmationDialog,
  type PixConfirmationStep,
} from "@/features/security/PixConfirmationDialog";
import { ProtectionStatusSummary } from "@/features/security/ProtectionStatusSummary";
import { SecurityAlertDetailsModal } from "@/features/security/SecurityAlertDetailsModal";
import { SecurityAlerts } from "@/features/security/SecurityAlerts";
import { SecurityGuidance } from "@/features/security/SecurityGuidance";
import {
  pixMockData,
  type PixRecentTransfer,
  type StatusPix,
} from "@/mocks/pixMockData";
import {
  getLocalPixTransfersSnapshot,
  getServerPixTransfersSnapshot,
  mergePixTransfers,
  saveLocalPixTransfer,
  subscribeToLocalPixTransfers,
} from "@/features/pix/pixLocalTransfers";
import type {
  SecurityAlertMock,
  SecurityResolution,
} from "@/mocks/securityMockData";

type SecurityCenterProps = {
  initialPendingTransfers: PixRecentTransfer[];
  initialAlerts: SecurityAlertMock[];
};

type SecurityCenterState = {
  transfers: PixRecentTransfer[];
  alerts: SecurityAlertMock[];
};

type SecurityCenterAction =
  {
    type: "transition-pix";
    transferId: string;
    origin: PixRecentTransfer["origem"];
    nextStatus: Exclude<StatusPix, "AGUARDANDO_VERIFICACAO">;
    updatedAt: string;
  };

type ActivePixDialog = {
  transferId: string;
  origin: PixRecentTransfer["origem"];
  step: PixConfirmationStep;
};

const allowedPixTransitions: Record<StatusPix, readonly StatusPix[]> = {
  AGUARDANDO_VERIFICACAO: ["AGUARDANDO_CONFIRMACAO", "CANCELADA"],
  AGUARDANDO_CONFIRMACAO: ["CONCLUIDA", "CANCELADA"],
  CONCLUIDA: [],
  CANCELADA: [],
};

function sortAlerts(alerts: SecurityAlertMock[]) {
  return [...alerts].sort(
    (first, second) =>
      new Date(second.dataHora).getTime() -
      new Date(first.dataHora).getTime(),
  );
}

function getUpdatedAlert(
  transfer: PixRecentTransfer,
  status: Exclude<StatusPix, "AGUARDANDO_VERIFICACAO">,
  updatedAt: string,
): SecurityAlertMock {
  const cancelled = status === "CANCELADA";
  const completed = status === "CONCLUIDA";
  const resolution: SecurityResolution = status;

  return {
    id: `alerta-${transfer.origem}-${transfer.id}`,
    type: cancelled
      ? "CANCELLED_TRANSFER"
      : completed
        ? "PIX_CONFIRMED"
        : "PIX_PAUSE",
    title: cancelled
      ? "Pix cancelado"
      : completed
        ? "Pix concluído"
        : "Pix aguardando confirmação",
    description: cancelled
      ? transfer.origem === "SIMULADA"
        ? "O estado demonstrativo foi atualizado para CANCELADA. Nenhum saldo real foi movimentado."
        : "O Pix foi cancelado. Nenhum saldo foi movimentado."
      : completed
        ? transfer.origem === "SIMULADA"
          ? "O estado demonstrativo foi atualizado para CONCLUIDA. Nenhuma operação foi enviada à API."
          : ""
        : "",
    dataHora: updatedAt,
    status: "RESOLVIDO",
    transactionId: transfer.id,
    resolution,
    origem: transfer.origem,
  };
}

function getTransferAlert(transfer: PixRecentTransfer): SecurityAlertMock {
  if (transfer.status === "AGUARDANDO_VERIFICACAO") {
    return {
      id: `alerta-${transfer.origem}-${transfer.id}`,
      type: "PIX_PAUSE",
      title: "Pix pausado para verificação",
      description:
        "Simulação de Pix pausado para verificação. Nenhuma confirmação ou movimentação de saldo real ocorreu.",
      dataHora: transfer.dataHoraSolicitacao,
      status: "PENDENTE",
      transactionId: transfer.id,
      resolution: null,
      origem: transfer.origem,
    };
  }

  return getUpdatedAlert(
    transfer,
    transfer.status,
    transfer.dataHoraConfirmacao ?? transfer.dataHoraSolicitacao,
  );
}

function securityCenterReducer(
  state: SecurityCenterState,
  action: SecurityCenterAction,
): SecurityCenterState {
  const transfer = state.transfers.find(
    (current) =>
      current.id === action.transferId && current.origem === action.origin,
  );

  if (
    !transfer ||
    !allowedPixTransitions[transfer.status].includes(action.nextStatus)
  ) {
    return state;
  }

  const updatedTransfer: PixRecentTransfer = {
    ...transfer,
    status: action.nextStatus,
    dataHoraConfirmacao:
      action.nextStatus === "CONCLUIDA" ? action.updatedAt : null,
  };
  const updatedAlert = getUpdatedAlert(
    updatedTransfer,
    action.nextStatus,
    action.updatedAt,
  );
  const hasMatchingAlert = state.alerts.some(
    (alert) =>
      alert.transactionId === transfer.id &&
      alert.origem === transfer.origem,
  );

  return {
    transfers: state.transfers.map((current) =>
      current.id === transfer.id && current.origem === transfer.origem
        ? updatedTransfer
        : current,
    ),
    alerts: sortAlerts(
      hasMatchingAlert
        ? state.alerts.map((alert) =>
            alert.transactionId === transfer.id ? updatedAlert : alert,
          )
        : [...state.alerts, updatedAlert],
    ),
  };
}

export function SecurityCenter({
  initialPendingTransfers,
  initialAlerts,
}: SecurityCenterProps) {
  const [state, dispatch] = useReducer(securityCenterReducer, {
    transfers: initialPendingTransfers,
    alerts: initialAlerts,
  });
  const storedTransfers = useSyncExternalStore(
    subscribeToLocalPixTransfers,
    getLocalPixTransfersSnapshot,
    getServerPixTransfersSnapshot,
  );
  const localSecurityTransfers = useMemo(
    () =>
      storedTransfers.filter(
        (transfer) =>
          transfer.origem === "SIMULADA" &&
          (transfer.simulacaoAltoRisco ||
            transfer.valor >= pixMockData.risk.highRiskAmountThreshold),
      ),
    [storedTransfers],
  );
  const transfers = useMemo(
    () => mergePixTransfers(state.transfers, localSecurityTransfers),
    [state.transfers, localSecurityTransfers],
  );
  const alerts = useMemo(
    () =>
      sortAlerts([
        ...state.alerts.filter(
          (alert) =>
            !localSecurityTransfers.some(
              (transfer) =>
                transfer.id === alert.transactionId &&
                transfer.origem === alert.origem,
            ),
        ),
        ...localSecurityTransfers.map(getTransferAlert),
      ]),
    [state.alerts, localSecurityTransfers],
  );
  const [selectedAlertId, setSelectedAlertId] = useState<string | null>(null);
  const [activePixDialog, setActivePixDialog] =
    useState<ActivePixDialog | null>(null);

  const verificationTransfers = transfers.filter(
    (transfer) => transfer.status === "AGUARDANDO_VERIFICACAO",
  );
  const confirmationTransfers = transfers.filter(
    (transfer) => transfer.status === "AGUARDANDO_CONFIRMACAO",
  );
  const selectedAlert =
    alerts.find((alert) => alert.id === selectedAlertId) ?? null;
  const selectedAlertTransfer = selectedAlert?.transactionId
    ? transfers.find(
        (transfer) =>
          transfer.id === selectedAlert.transactionId &&
          transfer.origem === selectedAlert.origem,
      ) ?? null
    : null;
  const selectedTransfer = activePixDialog
    ? transfers.find(
        (transfer) =>
          transfer.id === activePixDialog.transferId &&
          transfer.origem === activePixDialog.origin,
      ) ?? null
    : null;

  const closeAlertDialog = useCallback(() => {
    setSelectedAlertId(null);
  }, [setSelectedAlertId]);

  const closePixDialog = useCallback(() => {
    setActivePixDialog(null);
  }, [setActivePixDialog]);

  const transitionTransfer = useCallback(
    (
      transferId: string,
      origin: PixRecentTransfer["origem"],
      nextStatus: Exclude<StatusPix, "AGUARDANDO_VERIFICACAO">,
    ) => {
      const currentTransfer = transfers.find(
        (transfer) =>
          transfer.id === transferId && transfer.origem === origin,
      );
      if (
        !currentTransfer ||
        !allowedPixTransitions[currentTransfer.status].includes(nextStatus)
      ) {
        return;
      }
      if (currentTransfer.origem !== "SIMULADA") {
        throw new Error("Operações reais não podem ser alteradas pela demonstração.");
      }

      const updatedAt = new Date().toISOString();
      saveLocalPixTransfer({
        ...currentTransfer,
        status: nextStatus,
        dataHoraConfirmacao:
          nextStatus === "CONCLUIDA" ? updatedAt : null,
      });
      dispatch({
        type: "transition-pix",
        transferId,
        origin,
        nextStatus,
        updatedAt,
      });
    },
    [transfers],
  );

  const approveVerification = useCallback(() => {
    if (
      !selectedTransfer ||
      selectedTransfer.status !== "AGUARDANDO_VERIFICACAO"
    ) {
      return;
    }

    transitionTransfer(
      selectedTransfer.id,
      selectedTransfer.origem,
      "AGUARDANDO_CONFIRMACAO",
    );
    setActivePixDialog({
      transferId: selectedTransfer.id,
      origin: selectedTransfer.origem,
      step: "final-confirmation",
    });
  }, [selectedTransfer, setActivePixDialog, transitionTransfer]);

  const confirmPix = useCallback(() => {
    if (
      !selectedTransfer ||
      selectedTransfer.status !== "AGUARDANDO_CONFIRMACAO"
    ) {
      return;
    }

    transitionTransfer(
      selectedTransfer.id,
      selectedTransfer.origem,
      "CONCLUIDA",
    );
    setActivePixDialog({
      transferId: selectedTransfer.id,
      origin: selectedTransfer.origem,
      step: "success",
    });
  }, [selectedTransfer, setActivePixDialog, transitionTransfer]);

  const confirmCancellation = useCallback(() => {
    if (
      !selectedTransfer ||
      !["AGUARDANDO_VERIFICACAO", "AGUARDANDO_CONFIRMACAO"].includes(
        selectedTransfer.status,
      )
    ) {
      return;
    }

    transitionTransfer(
      selectedTransfer.id,
      selectedTransfer.origem,
      "CANCELADA",
    );
    setActivePixDialog({
      transferId: selectedTransfer.id,
      origin: selectedTransfer.origem,
      step: "success",
    });
  }, [selectedTransfer, setActivePixDialog, transitionTransfer]);

  const requestCancellation = useCallback(() => {
    if (!selectedTransfer) {
      return;
    }

    setActivePixDialog({
      transferId: selectedTransfer.id,
      origin: selectedTransfer.origem,
      step:
        selectedTransfer.status === "AGUARDANDO_CONFIRMACAO"
          ? "cancel-confirmation"
          : "cancel-verification",
    });
  }, [selectedTransfer, setActivePixDialog]);

  const returnFromCancellation = useCallback(() => {
    if (
      activePixDialog?.step === "cancel-confirmation" &&
      selectedTransfer?.status === "AGUARDANDO_CONFIRMACAO"
    ) {
      setActivePixDialog({
        transferId: selectedTransfer.id,
        origin: selectedTransfer.origem,
        step: "final-confirmation",
      });
      return;
    }

    setActivePixDialog(null);
  }, [activePixDialog, selectedTransfer, setActivePixDialog]);

  return (
    <div className="mx-auto w-full max-w-5xl space-y-6 sm:space-y-8">
      <section aria-labelledby="security-center-title">
        <p className="mt-2 text-sm text-muted-foreground sm:text-base">
          Gerencie suas proteções e revise alertas.
        </p>
      </section>

      <ProtectionStatusSummary />
      <PendingVerifications
        verificationTransfers={verificationTransfers}
        confirmationTransfers={confirmationTransfers}
        onCancelVerification={(transfer) =>
          setActivePixDialog({
            transferId: transfer.id,
            origin: transfer.origem,
            step: "cancel-verification",
          })
        }
        onReviewVerification={(transfer) =>
          setActivePixDialog({
            transferId: transfer.id,
            origin: transfer.origem,
            step: "verification-review",
          })
        }
        onCancelConfirmation={(transfer) =>
          setActivePixDialog({
            transferId: transfer.id,
            origin: transfer.origem,
            step: "cancel-confirmation",
          })
        }
        onConfirmPix={(transfer) =>
          setActivePixDialog({
            transferId: transfer.id,
            origin: transfer.origem,
            step: "final-confirmation",
          })
        }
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
      {selectedTransfer && activePixDialog ? (
        <PixConfirmationDialog
          transfer={selectedTransfer}
          step={activePixDialog.step}
          onClose={closePixDialog}
          onApproveVerification={approveVerification}
          onConfirmPix={confirmPix}
          onRequestCancel={requestCancellation}
          onCancelBack={returnFromCancellation}
          onConfirmCancel={confirmCancellation}
        />
      ) : null}
    </div>
  );
}
