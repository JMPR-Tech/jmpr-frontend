"use client";

import { AlertTriangle, Check, CircleHelp } from "lucide-react";
import { Button } from "@/components/ui/button";
import { formatCurrency, formatDateTime, maskPixKey } from "@/features/pix/pixFormatting";
import { SecurityDialog } from "@/features/security/SecurityDialog";
import { pixMockData, type PixRecentTransfer, type StatusPix } from "@/mocks/pixMockData";

export type PixConfirmationStep =
  | "verification-review"
  | "final-confirmation"
  | "cancel-verification"
  | "cancel-confirmation"
  | "success";

type PixConfirmationDialogProps = {
  transfer: PixRecentTransfer;
  step: PixConfirmationStep;
  onClose: () => void;
  onApproveVerification: () => void;
  onConfirmPix: () => void;
  onRequestCancel: () => void;
  onCancelBack: () => void;
  onConfirmCancel: () => void;
};

function getStatusLabel(status: StatusPix) {
  switch (status) {
    case "AGUARDANDO_VERIFICACAO":
      return "Aguardando verificação";
    case "AGUARDANDO_CONFIRMACAO":
      return "Aguardando confirmação";
    case "CONCLUIDA":
      return "Concluído";
    case "CANCELADA":
      return "Cancelado";
  }
}

export function PixConfirmationDialog({
  transfer,
  step,
  onClose,
  onApproveVerification,
  onConfirmPix,
  onRequestCancel,
  onCancelBack,
  onConfirmCancel,
}: PixConfirmationDialogProps) {
  const isCancelStep =
    step === "cancel-verification" || step === "cancel-confirmation";
  const isSuccessStep = step === "success";
  const isSimulated = transfer.origem === "SIMULADA";
  const recipient = pixMockData.contatos.find(
    (contact) => contact.conta.id === transfer.contaDestino,
  );
  const pixKey = recipient?.chaves[0]?.valor;
  const riskClassification =
    transfer.simulacaoAltoRisco
      ? "Alto (simulação de demonstração)"
      : "Baixo (simulação de demonstração)";
  const title =
    step === "verification-review"
      ? "Aprovar verificação e continuar?"
      : step === "final-confirmation"
        ? "Verificação aprovada!"
        : isCancelStep
          ? "Cancelar Pix?"
          : transfer.status === "CANCELADA"
            ? isSimulated
              ? "Simulação cancelada"
              : "Pix cancelado"
            : isSimulated
              ? "Demonstração concluída"
              : "Pix confirmado";
  const description =
    step === "verification-review"
      ? isSimulated
        ? "Esta aprovação atualiza somente o estado demonstrativo para aguardando confirmação; não conclui a transferência nem chama a API."
        : "A aprovação encerra somente a etapa de verificação e não conclui a transferência."
      : step === "final-confirmation"
        ? isSimulated
          ? "A verificação demonstrativa foi aprovada. A transferência ainda não foi realizada; confira os dados antes da confirmação final."
          : "A operação passou pela etapa de verificação e agora aguarda sua confirmação final. Confira os dados antes de confirmar o Pix."
        : isCancelStep
          ? isSimulated
            ? "Deseja cancelar esta demonstração? O estado demonstrativo será atualizado e nenhum saldo real será movimentado."
            : "Deseja cancelar este Pix? A operação será marcada como cancelada e nenhum saldo será movimentado."
          : transfer.status === "CANCELADA"
            ? isSimulated
              ? "O estado demonstrativo foi atualizado para CANCELADA. Nenhuma operação foi enviada à API e nenhum saldo real foi movimentado."
              : "O Pix foi cancelado. Nenhum saldo foi movimentado."
            : isSimulated
              ? "O estado demonstrativo foi atualizado para CONCLUIDA. Nenhuma operação foi enviada à API e nenhum saldo real foi movimentado."
              : "O Pix foi confirmado e concluído. Nenhum saldo real foi movimentado.";

  return (
    <SecurityDialog
      titleId="pix-confirmation-dialog-title"
      closeLabel="Fechar detalhes do Pix"
      onClose={onClose}
    >
      <div className="flex items-start gap-3 pr-10">
        <span
          className={`flex size-11 shrink-0 items-center justify-center rounded-xl ${
            isSuccessStep
              ? "bg-emerald-100 text-emerald-700"
              : isCancelStep
                ? "bg-destructive/10 text-destructive"
                : step === "final-confirmation"
                  ? "bg-emerald-100 text-emerald-700"
                  : "bg-[#e8de88]/40 text-[#716715]"
          }`}
        >
          {isSuccessStep || step === "final-confirmation" ? (
            <Check aria-hidden="true" className="size-5" />
          ) : isCancelStep ? (
            <AlertTriangle aria-hidden="true" className="size-5" />
          ) : (
            <CircleHelp aria-hidden="true" className="size-5" />
          )}
        </span>
        <div className="min-w-0">
          <p className="text-xs font-medium text-muted-foreground">
            {step === "verification-review"
              ? "Revisão da operação"
              : step === "final-confirmation"
                ? "Confirmação final"
                : isCancelStep
                  ? "Confirmação de cancelamento"
                  : "Resultado da operação"}
          </p>
          {isSimulated ? (
            <p className="mt-1 text-xs font-medium text-primary">
                  Simulação de demonstração
            </p>
          ) : null}
          <h2
            id="pix-confirmation-dialog-title"
            className="mt-1 text-lg font-semibold tracking-tight"
          >
            {title}
          </h2>
        </div>
      </div>

      <p className="mt-4 text-sm leading-6 text-muted-foreground">
        {description}
      </p>

      <dl className="mt-5 grid gap-4 rounded-2xl bg-surface/60 p-4 sm:grid-cols-2">
        <div>
          <dt className="text-xs font-medium text-muted-foreground">
            Destinatário
          </dt>
          <dd className="mt-1 break-words text-sm font-semibold">
            {transfer.destinatarioNome}
          </dd>
        </div>
        <div>
          <dt className="text-xs font-medium text-muted-foreground">
            Chave Pix
          </dt>
          <dd className="mt-1 break-all text-sm font-semibold">
            {pixKey ? maskPixKey(pixKey) : "Não informado"}
          </dd>
        </div>
        <div>
          <dt className="text-xs font-medium text-muted-foreground">Valor</dt>
          <dd className="mt-1 text-sm font-semibold">
            {formatCurrency(transfer.valor)}
          </dd>
        </div>
        <div>
          <dt className="text-xs font-medium text-muted-foreground">
            Descrição
          </dt>
          <dd className="mt-1 break-words text-sm font-semibold">
            {transfer.descricao}
          </dd>
        </div>
        <div>
          <dt className="text-xs font-medium text-muted-foreground">
            Data e horário
          </dt>
          <dd className="mt-1 text-sm font-semibold">
            {formatDateTime(
              transfer.dataHoraConfirmacao ?? transfer.dataHoraSolicitacao,
            )}
          </dd>
        </div>
        <div>
          <dt className="text-xs font-medium text-muted-foreground">Status</dt>
          <dd className="mt-1 text-sm font-semibold">
            {getStatusLabel(transfer.status)}
          </dd>
        </div>
        {step === "verification-review" ? (
          <div>
            <dt className="text-xs font-medium text-muted-foreground">
              Classificação de risco
            </dt>
            <dd className="mt-1 text-sm font-semibold text-amber-800">
              {riskClassification}
            </dd>
          </div>
        ) : null}
      </dl>

      <p className="mt-4 rounded-2xl border border-primary/15 bg-primary/5 p-3.5 text-xs leading-5 text-muted-foreground">
        {isSimulated
          ? "Fluxo exclusivamente demonstrativo: nenhuma verificação, confirmação ou ação de cancelamento será enviada à API; nenhum saldo real será movimentado."
          : "Nenhum saldo real será movimentado."}
      </p>

      <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
        {step === "verification-review" ? (
          <>
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              className="min-h-11 w-full sm:w-auto"
            >
              Voltar para análise
            </Button>
            <Button
              type="button"
              onClick={onApproveVerification}
              className="min-h-11 w-full sm:w-auto"
            >
              Aprovar verificação e continuar
            </Button>
          </>
        ) : null}

        {step === "final-confirmation" ? (
          <>
            <Button
              type="button"
              variant="destructive"
              onClick={onRequestCancel}
              className="min-h-11 w-full sm:w-auto"
            >
              Cancelar Pix
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              className="min-h-11 w-full sm:w-auto"
            >
              Voltar
            </Button>
            <Button
              type="button"
              onClick={onConfirmPix}
              className="min-h-11 w-full sm:w-auto"
            >
              Confirmar Pix
            </Button>
          </>
        ) : null}

        {isCancelStep ? (
          <>
            <Button
              type="button"
              variant="outline"
              onClick={onCancelBack}
              className="min-h-11 w-full sm:w-auto"
            >
              Voltar
            </Button>
            <Button
              type="button"
              variant="destructive"
              onClick={onConfirmCancel}
              className="min-h-11 w-full sm:w-auto"
            >
              Confirmar cancelamento
            </Button>
          </>
        ) : null}

        {isSuccessStep ? (
          <Button
            type="button"
            onClick={onClose}
            className="min-h-11 w-full sm:w-auto"
          >
            Fechar
          </Button>
        ) : null}
      </div>
    </SecurityDialog>
  );
}
