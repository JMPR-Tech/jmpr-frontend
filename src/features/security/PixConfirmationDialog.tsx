"use client";

import { AlertTriangle, Check, CircleHelp } from "lucide-react";
import { Button } from "@/components/ui/button";
import { formatCurrency, formatDateTime } from "@/features/pix/pixFormatting";
import { SecurityDialog } from "@/features/security/SecurityDialog";
import type { PixResponseDTO, StatusPix } from "@/types/pix";

export type PixConfirmationStep =
  | "verification-review"
  | "final-confirmation"
  | "cancel-verification"
  | "cancel-confirmation"
  | "success";

type PixConfirmationDialogProps = {
  transfer: PixResponseDTO & { id: string; status: StatusPix };
  step: PixConfirmationStep;
  isWorking: boolean;
  error: string | null;
  onClose: () => void;
  onApproveVerification: () => void;
  onRejectVerification: () => void;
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

function getDateLabel(value: string | null | undefined) {
  if (!value) {
    return "Não informada pela API";
  }
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? "Data indisponível"
    : formatDateTime(value);
}

export function PixConfirmationDialog({
  transfer,
  step,
  isWorking,
  error,
  onClose,
  onApproveVerification,
  onRejectVerification,
  onConfirmPix,
  onRequestCancel,
  onCancelBack,
  onConfirmCancel,
}: PixConfirmationDialogProps) {
  const isCancelStep =
    step === "cancel-verification" || step === "cancel-confirmation";
  const isSuccessStep = step === "success";
  const title =
    step === "verification-review"
      ? "Revisar verificação do Pix"
      : step === "final-confirmation"
        ? "Verificação aprovada"
        : isCancelStep
          ? "Cancelar Pix?"
          : transfer.status === "CANCELADA"
            ? "Pix cancelado"
            : "Pix concluído";
  const description =
    step === "verification-review"
      ? "Aprovar move a operação apenas para a confirmação final. Reprovar cancela a solicitação conforme a resposta da API."
      : step === "final-confirmation"
        ? "Confira os dados. O Pix ainda não foi concluído e aguarda sua confirmação final."
        : isCancelStep
          ? "Confirme o cancelamento. A interface só será atualizada após a resposta da API."
          : transfer.status === "CANCELADA"
            ? "A API confirmou o cancelamento desta transferência."
            : "A API confirmou a conclusão desta transferência.";
  const requestedValue =
    typeof transfer.valor === "number"
      ? formatCurrency(transfer.valor)
      : "Não informado pela API";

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
          {isSuccessStep ? (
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
          <dd className="mt-1 text-sm font-semibold">
            {transfer.nomeDestinatario || "Não informado pela API"}
          </dd>
        </div>
        <div>
          <dt className="text-xs font-medium text-muted-foreground">
            Chave Pix
          </dt>
          <dd className="mt-1 break-all text-sm font-semibold">
            {transfer.chavePixMascarada || "Ocultada pela API"}
          </dd>
        </div>
        <div>
          <dt className="text-xs font-medium text-muted-foreground">Valor</dt>
          <dd className="mt-1 text-sm font-semibold">{requestedValue}</dd>
        </div>
        <div>
          <dt className="text-xs font-medium text-muted-foreground">
            Descrição
          </dt>
          <dd className="mt-1 break-words text-sm font-semibold">
            {transfer.descricao || "Sem descrição"}
          </dd>
        </div>
        <div>
          <dt className="text-xs font-medium text-muted-foreground">
            Data e horário
          </dt>
          <dd className="mt-1 text-sm font-semibold">
            {getDateLabel(transfer.dataHoraSolicitacao)}
          </dd>
        </div>
        <div>
          <dt className="text-xs font-medium text-muted-foreground">Status</dt>
          <dd className="mt-1 text-sm font-semibold">
            {getStatusLabel(transfer.status)}
          </dd>
        </div>
        {step === "verification-review" &&
        transfer.status === "AGUARDANDO_VERIFICACAO" ? (
          <div>
            <dt className="text-xs font-medium text-muted-foreground">
              Classificação de risco
            </dt>
            <dd className="mt-1 text-sm font-semibold text-amber-800">
              {transfer.classificacaoRisco === "ALTO"
                ? "Alto"
                : transfer.classificacaoRisco === "BAIXO"
                  ? "Baixo"
                  : "Não informada pela API"}
            </dd>
          </div>
        ) : null}
      </dl>

      {error ? (
        <p
          role="alert"
          className="mt-4 rounded-xl border border-destructive/20 bg-destructive/5 p-3 text-sm text-destructive"
        >
          {error}
        </p>
      ) : null}

      <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
        {step === "verification-review" ? (
          <>
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              disabled={isWorking}
              className="min-h-11 w-full sm:w-auto"
            >
              Voltar
            </Button>
            <Button
              type="button"
              variant="destructive"
              onClick={onRejectVerification}
              disabled={isWorking}
              className="min-h-11 w-full sm:w-auto"
            >
              {isWorking ? "Processando..." : "Reprovar Pix"}
            </Button>
            <Button
              type="button"
              onClick={onApproveVerification}
              disabled={isWorking}
              className="min-h-11 w-full sm:w-auto"
            >
              {isWorking ? "Processando..." : "Aprovar verificação"}
            </Button>
          </>
        ) : null}
        {step === "verification-review" &&
        transfer.status !== "AGUARDANDO_VERIFICACAO" ? (
          <Button
            type="button"
            variant="outline"
            onClick={onClose}
            className="min-h-11 w-full sm:w-auto"
          >
            Fechar
          </Button>
        ) : null}

        {step === "final-confirmation" &&
        transfer.status === "AGUARDANDO_CONFIRMACAO" ? (
          <>
            <Button
              type="button"
              variant="destructive"
              onClick={onRequestCancel}
              disabled={isWorking}
              className="min-h-11 w-full sm:w-auto"
            >
              Cancelar Pix
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              disabled={isWorking}
              className="min-h-11 w-full sm:w-auto"
            >
              Voltar
            </Button>
            <Button
              type="button"
              onClick={onConfirmPix}
              disabled={isWorking}
              className="min-h-11 w-full sm:w-auto"
            >
              {isWorking ? "Confirmando..." : "Confirmar Pix"}
            </Button>
          </>
        ) : null}
        {step === "final-confirmation" &&
        transfer.status !== "AGUARDANDO_CONFIRMACAO" ? (
          <Button
            type="button"
            variant="outline"
            onClick={onClose}
            className="min-h-11 w-full sm:w-auto"
          >
            Fechar
          </Button>
        ) : null}

        {isCancelStep &&
        (transfer.status === "AGUARDANDO_VERIFICACAO" ||
          transfer.status === "AGUARDANDO_CONFIRMACAO") ? (
          <>
            <Button
              type="button"
              variant="outline"
              onClick={onCancelBack}
              disabled={isWorking}
              className="min-h-11 w-full sm:w-auto"
            >
              Voltar
            </Button>
            <Button
              type="button"
              variant="destructive"
              onClick={onConfirmCancel}
              disabled={isWorking}
              className="min-h-11 w-full sm:w-auto"
            >
              {isWorking ? "Cancelando..." : "Confirmar cancelamento"}
            </Button>
          </>
        ) : null}
        {isCancelStep &&
        transfer.status !== "AGUARDANDO_VERIFICACAO" &&
        transfer.status !== "AGUARDANDO_CONFIRMACAO" ? (
          <Button
            type="button"
            variant="outline"
            onClick={onClose}
            className="min-h-11 w-full sm:w-auto"
          >
            Fechar
          </Button>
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
