"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useCustomerAccount } from "@/components/accounts/CustomerAccountProvider";
import { PendingVerifications } from "@/features/security/PendingVerifications";
import {
  PixConfirmationDialog,
  type PixConfirmationStep,
} from "@/features/security/PixConfirmationDialog";
import { PixProtectionWarnings } from "@/features/security/PixProtectionWarnings";
import { ProtectionStatusSummary } from "@/features/security/ProtectionStatusSummary";
import { SecurityAlertDetailsModal } from "@/features/security/SecurityAlertDetailsModal";
import { SecurityAlerts } from "@/features/security/SecurityAlerts";
import { SecurityGuidance } from "@/features/security/SecurityGuidance";
import { buildSecurityHistory } from "@/features/security/securityHistory";
import { useAvisosHorario } from "@/hooks/useAvisosHorario";
import {
  getCurrentPixOperations,
  removeCurrentPixOperation,
  saveCurrentPixOperation,
} from "@/lib/currentPixOperations";
import { ApiError, getApiErrorMessage } from "@/lib/api";
import {
  cancelarPix,
  confirmarPix,
  verificarPix,
} from "@/services/pixService";
import type {
  PixResponseDTO,
  StatusPix,
} from "@/types/pix";
type SessionPix = PixResponseDTO & {
  id: string;
  contaOrigemId: string;
  status: StatusPix;
};

type ActivePixDialog = {
  transferId: string;
  step: PixConfirmationStep;
};

type SessionOperationsState = {
  accountId: string | null;
  operations: SessionPix[];
  error: string;
};

const validStatuses: StatusPix[] = [
  "AGUARDANDO_VERIFICACAO",
  "AGUARDANDO_CONFIRMACAO",
  "CONCLUIDA",
  "CANCELADA",
];

function isValidStatus(status: unknown): status is StatusPix {
  return validStatuses.some((validStatus) => validStatus === status);
}

function isSessionPix(operation: PixResponseDTO): operation is SessionPix {
  return (
    typeof operation.id === "string" &&
    typeof operation.contaOrigemId === "string" &&
    isValidStatus(operation.status)
  );
}

function mergePixResponse(
  response: PixResponseDTO,
  current: SessionPix,
  accountId: string,
): SessionPix {
  if (response.id !== current.id || !isValidStatus(response.status)) {
    throw new ApiError("A API retornou um estado inválido para este Pix.");
  }
  if (
    response.contaOrigemId &&
    response.contaOrigemId.toLowerCase() !== accountId.toLowerCase()
  ) {
    throw new ApiError("A API retornou um Pix de outra conta de origem.");
  }

  return {
    ...current,
    ...response,
    id: current.id,
    contaOrigemId: response.contaOrigemId ?? current.contaOrigemId,
    status: response.status,
  };
}

function getActionError(error: unknown) {
  return getApiErrorMessage(error);
}

export function SecurityCenter() {
  const { account, accountError, accountStatus } = useCustomerAccount();
  const [sessionOperations, setSessionOperations] =
    useState<SessionOperationsState>({
      accountId: null,
      operations: [],
      error: "",
    });
  const [activePixDialog, setActivePixDialog] =
    useState<ActivePixDialog | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [isWorking, setIsWorking] = useState(false);
  const [selectedAlertId, setSelectedAlertId] = useState<string | null>(null);
  const operationInProgress = useRef(false);

  useEffect(() => {
    if (accountStatus === "loading") {
      return;
    }

    if (accountStatus !== "ready" || !account?.id) {
      return;
    }

    let active = true;
    const accountId = account.id;
    void Promise.resolve().then(() => {
      try {
        const currentOperations = getCurrentPixOperations()
          .filter(
            (operation) =>
              operation.accountId.toLowerCase() ===
              accountId.toLowerCase(),
          );
        const accountOperations = currentOperations
          .map(({ accountId: sourceAccountId, pix }) => ({
            ...pix,
            contaOrigemId: pix.contaOrigemId ?? sourceAccountId,
          }))
          .filter(isSessionPix);
        if (active) {
          setSessionOperations({
            accountId,
            operations: accountOperations,
            error: "",
          });
        }
      } catch {
        if (active) {
          setSessionOperations({
            accountId,
            operations: [],
            error:
              "Não foi possível carregar os Pix desta aba. A API não oferece uma consulta geral de pendências.",
          });
        }
      }
    });

    return () => {
      active = false;
    };
  }, [account?.id, accountStatus]);

  const operations =
    accountStatus === "ready" &&
    account?.id &&
    sessionOperations.accountId?.toLowerCase() === account.id.toLowerCase()
      ? sessionOperations.operations
      : [];
  const operationsError =
    account?.id &&
    sessionOperations.accountId?.toLowerCase() === account.id.toLowerCase()
      ? sessionOperations.error
      : "";
  const verificationTransfers = operations.filter(
    (operation) => operation.status === "AGUARDANDO_VERIFICACAO",
  );
  const confirmationTransfers = operations.filter(
    (operation) => operation.status === "AGUARDANDO_CONFIRMACAO",
  );
  const selectedTransfer = activePixDialog
    ? operations.find(
        (operation) => operation.id === activePixDialog.transferId,
      ) ?? null
    : null;
  const avisosHorario = useAvisosHorario(account?.id, accountStatus);
  const history = buildSecurityHistory(operations, avisosHorario.warnings);
  const selectedAlert =
    history.find((item) => item.id === selectedAlertId) ?? null;

  const closePixDialog = useCallback(() => {
    if (!operationInProgress.current) {
      setActivePixDialog(null);
      setActionError(null);
    }
  }, []);

  function persistUpdatedOperation(operation: SessionPix) {
    setSessionOperations((current) => ({
      ...current,
      operations: current.operations.map((item) =>
        item.id === operation.id ? operation : item,
      ),
    }));

    try {
      if (
        operation.status === "AGUARDANDO_VERIFICACAO" ||
        operation.status === "AGUARDANDO_CONFIRMACAO"
      ) {
        saveCurrentPixOperation(operation, operation.contaOrigemId);
      } else {
        removeCurrentPixOperation(operation.id);
      }
    } catch {
      setActionError(
        "A API atualizou o Pix, mas não foi possível guardar o estado nesta aba.",
      );
    }
  }

  async function runVerificationDecision(decision: "APROVAR" | "CANCELAR") {
    if (
      !selectedTransfer ||
      selectedTransfer.status !== "AGUARDANDO_VERIFICACAO" ||
      !account?.id ||
      operationInProgress.current
    ) {
      return;
    }

    operationInProgress.current = true;
    setIsWorking(true);
    setActionError(null);
    try {
      const response = await verificarPix(selectedTransfer.id, {
        decisao: decision,
      });
      const updated = mergePixResponse(response, selectedTransfer, account.id);
      persistUpdatedOperation(updated);

      if (decision === "APROVAR") {
        if (updated.status === "AGUARDANDO_CONFIRMACAO") {
          setActivePixDialog({
            transferId: updated.id,
            step: "final-confirmation",
          });
        } else if (updated.status === "CANCELADA") {
          setActivePixDialog({ transferId: updated.id, step: "success" });
        } else {
          setActionError(
            `A API retornou o status "${updated.status}" após a verificação. Esta etapa não conclui o Pix; siga apenas o fluxo de confirmação final.`,
          );
        }
      } else if (updated.status === "CANCELADA") {
        setActivePixDialog({ transferId: updated.id, step: "success" });
      } else {
        setActionError(
          `A API não confirmou a reprovação. Status atual: ${updated.status}.`,
        );
      }
    } catch (error: unknown) {
      setActionError(getActionError(error));
    } finally {
      operationInProgress.current = false;
      setIsWorking(false);
    }
  }

  async function confirmPix() {
    if (
      !selectedTransfer ||
      selectedTransfer.status !== "AGUARDANDO_CONFIRMACAO" ||
      !account?.id ||
      operationInProgress.current
    ) {
      return;
    }

    operationInProgress.current = true;
    setIsWorking(true);
    setActionError(null);
    try {
      const response = await confirmarPix(selectedTransfer.id);
      const updated = mergePixResponse(response, selectedTransfer, account.id);
      persistUpdatedOperation(updated);

      if (updated.status === "CONCLUIDA" || updated.status === "CANCELADA") {
        setActivePixDialog({ transferId: updated.id, step: "success" });
      } else if (updated.status === "AGUARDANDO_VERIFICACAO") {
        setActivePixDialog({
          transferId: updated.id,
          step: "verification-review",
        });
        setActionError(
          "A API retornou o Pix para verificação. A confirmação final não foi concluída.",
        );
      } else {
        setActionError(
          `A API ainda informa "${updated.status}". O Pix não foi apresentado como concluído.`,
        );
      }
    } catch (error: unknown) {
      setActionError(getActionError(error));
    } finally {
      operationInProgress.current = false;
      setIsWorking(false);
    }
  }

  async function cancelPix() {
    if (
      !selectedTransfer ||
      ![
        "AGUARDANDO_VERIFICACAO",
        "AGUARDANDO_CONFIRMACAO",
      ].includes(selectedTransfer.status) ||
      !account?.id ||
      operationInProgress.current
    ) {
      return;
    }

    operationInProgress.current = true;
    setIsWorking(true);
    setActionError(null);
    try {
      const response = await cancelarPix(selectedTransfer.id);
      const updated = mergePixResponse(response, selectedTransfer, account.id);
      persistUpdatedOperation(updated);

      if (updated.status === "CANCELADA" || updated.status === "CONCLUIDA") {
        setActivePixDialog({ transferId: updated.id, step: "success" });
      } else {
        setActionError(
          `A API não confirmou o cancelamento. Status atual: ${updated.status}.`,
        );
      }
    } catch (error: unknown) {
      setActionError(getActionError(error));
    } finally {
      operationInProgress.current = false;
      setIsWorking(false);
    }
  }

  function openCancelDialog(transfer: PixResponseDTO) {
    if (!isSessionPix(transfer)) {
      return;
    }

    setActionError(null);
    setActivePixDialog({
      transferId: transfer.id,
      step:
        transfer.status === "AGUARDANDO_CONFIRMACAO"
          ? "cancel-confirmation"
          : "cancel-verification",
    });
  }

  function cancelBack() {
    if (
      activePixDialog?.step === "cancel-confirmation" &&
      selectedTransfer?.status === "AGUARDANDO_CONFIRMACAO"
    ) {
      setActivePixDialog({
        transferId: selectedTransfer.id,
        step: "final-confirmation",
      });
      setActionError(null);
      return;
    }

    if (
      activePixDialog?.step === "cancel-verification" &&
      selectedTransfer?.status === "AGUARDANDO_VERIFICACAO"
    ) {
      setActivePixDialog({
        transferId: selectedTransfer.id,
        step: "verification-review",
      });
      setActionError(null);
      return;
    }

    closePixDialog();
  }

  const openReview = useCallback((transfer: PixResponseDTO) => {
    if (!isSessionPix(transfer)) {
      return;
    }

    setActionError(null);
    setActivePixDialog({
      transferId: transfer.id,
      step: "verification-review",
    });
  }, []);

  return (
    <div className="mx-auto w-full max-w-5xl space-y-6 sm:space-y-8">
      <section aria-labelledby="security-center-title">
        <p className="mt-2 text-sm text-muted-foreground sm:text-base">
          Gerencie suas proteções e revise alertas.
        </p>
      </section>

      <ProtectionStatusSummary />
      {operationsError ? (
        <p
          role="alert"
          className="rounded-2xl border border-destructive/20 bg-white p-4 text-sm text-destructive"
        >
          {operationsError}
        </p>
      ) : null}
      <PendingVerifications
        verificationTransfers={verificationTransfers}
        confirmationTransfers={confirmationTransfers}
        isWorking={isWorking}
        onCancelPix={openCancelDialog}
        onReviewVerification={openReview}
        onConfirmPix={(transfer) => {
          if (!isSessionPix(transfer)) {
            return;
          }
          setActionError(null);
          setActivePixDialog({
            transferId: transfer.id,
            step: "final-confirmation",
          });
        }}
      />
      <PixProtectionWarnings
        account={account}
        accountStatus={accountStatus}
        accountError={accountError}
        state={avisosHorario}
      />
      <SecurityAlerts
        items={history}
        status={avisosHorario.status}
        error={avisosHorario.error}
        onRetry={avisosHorario.retry}
        onView={(item) => setSelectedAlertId(item.id)}
      />
      <SecurityGuidance />

      {selectedAlert ? (
        <SecurityAlertDetailsModal
          item={selectedAlert}
          onClose={() => setSelectedAlertId(null)}
        />
      ) : null}
      {selectedTransfer && activePixDialog ? (
        <PixConfirmationDialog
          transfer={selectedTransfer}
          step={activePixDialog.step}
          isWorking={isWorking}
          error={actionError}
          onClose={closePixDialog}
          onApproveVerification={() =>
            void runVerificationDecision("APROVAR")
          }
          onRejectVerification={() =>
            void runVerificationDecision("CANCELAR")
          }
          onConfirmPix={() => void confirmPix()}
          onRequestCancel={() =>
            setActivePixDialog({
              transferId: selectedTransfer.id,
              step: "cancel-confirmation",
            })
          }
          onCancelBack={cancelBack}
          onConfirmCancel={() => void cancelPix()}
        />
      ) : null}
    </div>
  );
}
