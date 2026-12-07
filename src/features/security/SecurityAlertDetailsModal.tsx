"use client";

import { CalendarClock, CircleAlert } from "lucide-react";
import { formatCurrency, formatDateTime } from "@/features/pix/pixFormatting";
import { SecurityDialog } from "@/features/security/SecurityDialog";
import { pixMockData, type PixRecentTransfer } from "@/mocks/pixMockData";
import type { SecurityAlertMock } from "@/mocks/securityMockData";

type SecurityAlertDetailsModalProps = {
  alert: SecurityAlertMock;
  transfer: PixRecentTransfer | null;
  onClose: () => void;
};

function getResolutionLabel(alert: SecurityAlertMock) {
  if (alert.resolution === "CANCELADA") {
    return "Cancelada nesta demonstração";
  }

  if (alert.resolution === "CONCLUIDA") {
    return "Concluída nesta demonstração";
  }

  return alert.status === "PENDENTE"
    ? "Aguardando verificação"
    : "Resolvido";
}

export function SecurityAlertDetailsModal({
  alert,
  transfer,
  onClose,
}: SecurityAlertDetailsModalProps) {
  const recipient = transfer
    ? pixMockData.contatos.find(
        (contact) => contact.conta.id === transfer.contaDestino,
      )
    : null;

  return (
    <SecurityDialog
      titleId="security-alert-dialog-title"
      closeLabel="Fechar detalhes do alerta"
      onClose={onClose}
    >
      <div className="flex items-start gap-3 pr-10">
        <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-amber-100 text-amber-800">
          <CircleAlert aria-hidden="true" className="size-5" />
        </span>
        <div className="min-w-0">
          <p className="text-xs font-medium text-muted-foreground">
            Detalhes do alerta
          </p>
          <h2
            id="security-alert-dialog-title"
            className="mt-1 text-lg font-semibold tracking-tight"
          >
            {alert.title}
          </h2>
        </div>
      </div>

      <p className="mt-5 text-sm leading-6 text-muted-foreground">
        {alert.description}
      </p>

      <dl className="mt-5 grid gap-4 rounded-2xl bg-surface/60 p-4 sm:grid-cols-2">
        <div>
          <dt className="text-xs font-medium text-muted-foreground">
            Data e horário
          </dt>
          <dd className="mt-1 text-sm font-semibold">
            {formatDateTime(alert.dataHora)}
          </dd>
        </div>
        <div>
          <dt className="text-xs font-medium text-muted-foreground">
            Situação
          </dt>
          <dd className="mt-1 text-sm font-semibold">
            {getResolutionLabel(alert)}
          </dd>
        </div>
        {transfer ? (
          <>
            <div>
              <dt className="text-xs font-medium text-muted-foreground">
                Destinatário
              </dt>
              <dd className="mt-1 text-sm font-semibold">
                {transfer.destinatarioNome}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-medium text-muted-foreground">
                Valor demonstrativo
              </dt>
              <dd className="mt-1 text-sm font-semibold">
                {formatCurrency(transfer.valor)}
              </dd>
            </div>
            {recipient ? (
              <div className="sm:col-span-2">
                <dt className="text-xs font-medium text-muted-foreground">
                  Conta demonstrativa de destino
                </dt>
                <dd className="mt-1 text-sm font-semibold">
                  Agência {recipient.conta.agencia} · Conta{" "}
                  {recipient.conta.numero}
                </dd>
              </div>
            ) : null}
            <div className="sm:col-span-2">
              <dt className="text-xs font-medium text-muted-foreground">
                Solicitação
              </dt>
              <dd className="mt-1 inline-flex items-center gap-1.5 text-sm font-semibold">
                <CalendarClock aria-hidden="true" className="size-4" />
                {formatDateTime(transfer.dataHoraSolicitacao)}
              </dd>
            </div>
          </>
        ) : null}
      </dl>

      <p className="mt-4 text-xs leading-5 text-muted-foreground">
        Informações fictícias para demonstração; esta tela não acessa alertas
        reais nem movimenta saldo.
      </p>
    </SecurityDialog>
  );
}
