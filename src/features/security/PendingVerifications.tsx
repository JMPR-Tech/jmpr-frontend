import { AlertTriangle, ArrowRight, CirclePause } from "lucide-react";
import { Button } from "@/components/ui/button";
import { formatCurrency, formatDateTime } from "@/features/pix/pixFormatting";
import type { PixResponseDTO } from "@/types/pix";

type PendingVerificationsProps = {
  verificationTransfers: PixResponseDTO[];
  confirmationTransfers: PixResponseDTO[];
  isWorking: boolean;
  onCancelPix: (transfer: PixResponseDTO) => void;
  onReviewVerification: (transfer: PixResponseDTO) => void;
  onConfirmPix: (transfer: PixResponseDTO) => void;
};

function getRiskLabel(transfer: PixResponseDTO) {
  if (transfer.classificacaoRisco === "ALTO") {
    return "Alto";
  }
  if (transfer.classificacaoRisco === "BAIXO") {
    return "Baixo";
  }
  return "Não informado pela API";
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

function TransferDetails({
  transfer,
  statusLabel,
}: {
  transfer: PixResponseDTO;
  statusLabel: string;
}) {
  return (
    <dl className="mt-5 grid min-w-0 grid-cols-1 gap-4 rounded-2xl bg-surface/60 p-4 sm:grid-cols-2 lg:grid-cols-3">
      <div className="min-w-0">
        <dt className="text-xs font-medium text-muted-foreground">
          Destinatário
        </dt>
        <dd className="mt-1 break-words text-sm font-semibold">
          {transfer.nomeDestinatario || "Não informado pela API"}
        </dd>
      </div>
      <div className="min-w-0">
        <dt className="text-xs font-medium text-muted-foreground">Chave Pix</dt>
        <dd className="mt-1 break-all text-sm font-semibold">
          {transfer.chavePixMascarada || "Ocultada pela API"}
        </dd>
      </div>
      <div>
        <dt className="text-xs font-medium text-muted-foreground">Valor</dt>
        <dd className="mt-1 text-sm font-semibold">
          {typeof transfer.valor === "number"
            ? formatCurrency(transfer.valor)
            : "Não informado pela API"}
        </dd>
      </div>
      <div className="min-w-0">
        <dt className="text-xs font-medium text-muted-foreground">
          Classificação de risco
        </dt>
        <dd className="mt-1 break-words text-sm font-semibold">
          {getRiskLabel(transfer)}
        </dd>
      </div>
      <div className="min-w-0">
        <dt className="text-xs font-medium text-muted-foreground">
          Solicitação
        </dt>
        <dd className="mt-1 text-sm font-semibold">
          {getDateLabel(transfer.dataHoraSolicitacao)}
        </dd>
      </div>
      <div>
        <dt className="text-xs font-medium text-muted-foreground">Status</dt>
        <dd className="mt-1 text-sm font-semibold">{statusLabel}</dd>
      </div>
    </dl>
  );
}

export function PendingVerifications({
  verificationTransfers,
  confirmationTransfers,
  isWorking,
  onCancelPix,
  onReviewVerification,
  onConfirmPix,
}: PendingVerificationsProps) {
  return (
    <>
      <section aria-labelledby="pending-verifications-title">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <div>
            <h2
              id="pending-verifications-title"
              className="text-lg font-semibold tracking-tight"
            >
              Aguardando verificação{" "}
              <span className="text-muted-foreground">
                ({verificationTransfers.length})
              </span>
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Exibimos somente Pix reais criados nesta aba. A API não oferece
              uma consulta geral de pendências.
            </p>
          </div>
        </div>

        {verificationTransfers.length > 0 ? (
          <ul className="mt-3 space-y-3">
            {verificationTransfers.map((transfer) => (
              <li
                key={transfer.id}
                className="rounded-3xl border border-[#d9d08a] bg-white p-5 shadow-sm sm:p-6"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="flex min-w-0 items-start gap-3">
                    <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-[#e8de88]/35 text-[#716715]">
                      <CirclePause aria-hidden="true" className="size-5" />
                    </span>
                    <div className="min-w-0">
                      <h3 className="text-sm font-semibold">
                        Pix aguardando verificação
                      </h3>
                      <p className="mt-1 text-xs text-muted-foreground">
                        Classificação de risco: {getRiskLabel(transfer)}
                      </p>
                    </div>
                  </div>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-100 px-2.5 py-1 text-xs font-medium text-amber-900">
                    <AlertTriangle aria-hidden="true" className="size-3.5" />
                    Pendente
                  </span>
                </div>

                <TransferDetails
                  transfer={transfer}
                  statusLabel="Aguardando verificação"
                />

                <p className="mt-4 rounded-2xl border border-primary/10 bg-primary/5 p-3.5 text-xs leading-5 text-muted-foreground">
                  Aprovar a verificação não conclui o Pix; a confirmação final
                  ainda será necessária.
                </p>

                <div className="mt-5 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
                  <Button
                    type="button"
                    variant="destructive"
                    onClick={() => onCancelPix(transfer)}
                    disabled={isWorking}
                    className="min-h-11 w-full sm:w-auto"
                  >
                    Cancelar Pix
                  </Button>
                  <Button
                    type="button"
                    onClick={() => onReviewVerification(transfer)}
                    disabled={isWorking}
                    className="min-h-11 w-full sm:w-auto"
                  >
                    Revisar verificação
                    <ArrowRight aria-hidden="true" />
                  </Button>
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <div className="mt-3 flex items-center gap-3 rounded-2xl border border-dashed border-border bg-white p-5 text-sm text-muted-foreground">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-surface text-primary">
              <CirclePause aria-hidden="true" className="size-5" />
            </span>
            Nenhum Pix criado nesta aba aguardando verificação. Outros Pix
            pendentes não podem ser consultados pela API atual.
          </div>
        )}
      </section>

      {confirmationTransfers.length > 0 ? (
        <section aria-labelledby="pending-confirmation-title">
          <div>
            <h2
              id="pending-confirmation-title"
              className="text-lg font-semibold tracking-tight"
            >
              Aguardando confirmação{" "}
              <span className="text-muted-foreground">
                ({confirmationTransfers.length})
              </span>
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Pix aprovados nesta sessão que ainda aguardam confirmação final.
            </p>
          </div>
          <ul className="mt-3 space-y-3">
            {confirmationTransfers.map((transfer) => (
              <li
                key={transfer.id}
                className="rounded-3xl border border-[#d9d08a] bg-white p-5 shadow-sm sm:p-6"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <h3 className="text-sm font-semibold">
                    Pix aguardando confirmação
                  </h3>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-100 px-2.5 py-1 text-xs font-medium text-amber-900">
                    <AlertTriangle aria-hidden="true" className="size-3.5" />
                    Aguardando confirmação
                  </span>
                </div>
                <TransferDetails
                  transfer={transfer}
                  statusLabel="Aguardando confirmação"
                />
                <p className="mt-4 rounded-2xl border border-primary/10 bg-primary/5 p-3.5 text-xs leading-5 text-muted-foreground">
                  A verificação foi aprovada. O Pix ainda não foi concluído.
                </p>
                <div className="mt-5 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
                  <Button
                    type="button"
                    variant="destructive"
                    onClick={() => onCancelPix(transfer)}
                    disabled={isWorking}
                    className="min-h-11 w-full sm:w-auto"
                  >
                    Cancelar Pix
                  </Button>
                  <Button
                    type="button"
                    onClick={() => onConfirmPix(transfer)}
                    disabled={isWorking}
                    className="min-h-11 w-full sm:w-auto"
                  >
                    Confirmar Pix
                    <ArrowRight aria-hidden="true" />
                  </Button>
                </div>
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </>
  );
}
