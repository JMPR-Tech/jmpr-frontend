"use client";

import { Check, CircleHelp } from "lucide-react";
import { Button } from "@/components/ui/button";
import { formatCurrency, formatDateTime } from "@/features/pix/pixFormatting";
import { SecurityDialog } from "@/features/security/SecurityDialog";
import { pixMockData, type PixRecentTransfer } from "@/mocks/pixMockData";

type PixConfirmationDialogProps = {
  transfer: PixRecentTransfer;
  onClose: () => void;
  onConfirm: () => void;
};

export function PixConfirmationDialog({
  transfer,
  onClose,
  onConfirm,
}: PixConfirmationDialogProps) {
  const recipient = pixMockData.contatos.find(
    (contact) => contact.conta.id === transfer.contaDestino,
  );

  return (
    <SecurityDialog
      titleId="pix-confirmation-dialog-title"
      closeLabel="Fechar confirmação"
      onClose={onClose}
    >
      <div className="flex items-start gap-3 pr-10">
        <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-[#e8de88]/40 text-[#716715]">
          <CircleHelp aria-hidden="true" className="size-5" />
        </span>
        <div className="min-w-0">
          <p className="text-xs font-medium text-muted-foreground">
            Revisão final
          </p>
          <h2
            id="pix-confirmation-dialog-title"
            className="mt-1 text-lg font-semibold tracking-tight"
          >
            Confirmar prosseguimento do Pix?
          </h2>
        </div>
      </div>

      <p className="mt-4 text-sm leading-6 text-muted-foreground">
        Revise as informações. O Pix só será marcado como concluído nesta
        demonstração após a confirmação abaixo.
      </p>

      <dl className="mt-5 grid gap-4 rounded-2xl bg-surface/60 p-4 sm:grid-cols-2">
        <div>
          <dt className="text-xs font-medium text-muted-foreground">
            Destinatário
          </dt>
          <dd className="mt-1 text-sm font-semibold">
            {transfer.destinatarioNome}
          </dd>
        </div>
        <div>
          <dt className="text-xs font-medium text-muted-foreground">Valor</dt>
          <dd className="mt-1 text-sm font-semibold">
            {formatCurrency(transfer.valor)}
          </dd>
        </div>
        {recipient ? (
          <div>
            <dt className="text-xs font-medium text-muted-foreground">
              Conta demonstrativa
            </dt>
            <dd className="mt-1 text-sm font-semibold">
              Agência {recipient.conta.agencia} · Conta{" "}
              {recipient.conta.numero}
            </dd>
          </div>
        ) : null}
        <div>
          <dt className="text-xs font-medium text-muted-foreground">
            Solicitação
          </dt>
          <dd className="mt-1 text-sm font-semibold">
            {formatDateTime(transfer.dataHoraSolicitacao)}
          </dd>
        </div>
      </dl>

      <p className="mt-4 rounded-2xl border border-primary/15 bg-primary/5 p-3.5 text-xs leading-5 text-muted-foreground">
        Nenhum saldo real será movimentado e o horário de proteção não altera
        esta decisão demonstrativa.
      </p>

      <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
        <Button
          type="button"
          variant="outline"
          onClick={onClose}
          className="min-h-11 w-full sm:w-auto"
        >
          Voltar para revisão
        </Button>
        <Button
          type="button"
          onClick={onConfirm}
          className="min-h-11 w-full sm:w-auto"
        >
          <Check aria-hidden="true" />
          Confirmar e concluir
        </Button>
      </div>
    </SecurityDialog>
  );
}
