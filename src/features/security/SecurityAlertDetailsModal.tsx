"use client";

import { CalendarClock, CircleAlert } from "lucide-react";
import { formatCurrency, formatDateTime } from "@/features/pix/pixFormatting";
import { SecurityDialog } from "@/features/security/SecurityDialog";
import type { SecurityHistoryItem } from "@/features/security/securityHistory";

type SecurityAlertDetailsModalProps = {
  item: SecurityHistoryItem;
  onClose: () => void;
};

function formatDate(value: string | null | undefined) {
  if (!value || Number.isNaN(new Date(value).getTime())) {
    return null;
  }
  return formatDateTime(value);
}

const riskLabels = {
  ALTO: "Alto",
  BAIXO: "Baixo",
} as const;

export function SecurityAlertDetailsModal({
  item,
  onClose,
}: SecurityAlertDetailsModalProps) {
  const { pix } = item;
  const dates = [
    { label: "Solicitação", value: formatDate(pix.dataHoraSolicitacao) },
    { label: "Verificação", value: formatDate(pix.dataHoraVerificacao) },
    { label: "Confirmação", value: formatDate(pix.dataHoraConfirmacao) },
  ].filter((date) => date.value);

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
            {item.title}
          </h2>
        </div>
      </div>

      <p className="mt-5 text-sm leading-6 text-muted-foreground">
        {item.description}
      </p>

      <dl className="mt-5 grid gap-4 rounded-2xl bg-surface/60 p-4 sm:grid-cols-2">
        <div>
          <dt className="text-xs font-medium text-muted-foreground">
            Destinatário
          </dt>
          <dd className="mt-1 break-words text-sm font-semibold">
            {pix.nomeDestinatario || "—"}
          </dd>
        </div>
        <div>
          <dt className="text-xs font-medium text-muted-foreground">Valor</dt>
          <dd className="mt-1 text-sm font-semibold">
            {typeof pix.valor === "number"
              ? formatCurrency(pix.valor)
              : "—"}
          </dd>
        </div>
        <div>
          <dt className="text-xs font-medium text-muted-foreground">
            Chave Pix
          </dt>
          <dd className="mt-1 break-all text-sm font-semibold">
            {pix.chavePixMascarada || "—"}
          </dd>
        </div>
        <div>
          <dt className="text-xs font-medium text-muted-foreground">
            Risco na análise
          </dt>
          <dd className="mt-1 text-sm font-semibold">
            {pix.classificacaoRisco
              ? riskLabels[pix.classificacaoRisco]
              : "—"}
          </dd>
        </div>
        <div className="sm:col-span-2">
          <dt className="text-xs font-medium text-muted-foreground">
            Motivo do alerta
          </dt>
          <dd className="mt-1 text-sm font-semibold">
            {item.reasons.join(" · ")}
          </dd>
        </div>
        {dates.map((date) => (
          <div key={date.label}>
            <dt className="text-xs font-medium text-muted-foreground">
              {date.label}
            </dt>
            <dd className="mt-1 inline-flex items-center gap-1.5 text-sm font-semibold">
              <CalendarClock aria-hidden="true" className="size-4" />
              {date.value}
            </dd>
          </div>
        ))}
      </dl>
    </SecurityDialog>
  );
}
