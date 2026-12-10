import { AlertTriangle, ArrowRight, CirclePause } from "lucide-react";
import { Button } from "@/components/ui/button";
import { formatCurrency, formatDateTime, maskPixKey } from "@/features/pix/pixFormatting";
import { pixMockData, type PixRecentTransfer } from "@/mocks/pixMockData";

type PendingVerificationsProps = {
  verificationTransfers: PixRecentTransfer[];
  confirmationTransfers: PixRecentTransfer[];
  onCancelVerification: (transfer: PixRecentTransfer) => void;
  onReviewVerification: (transfer: PixRecentTransfer) => void;
  onCancelConfirmation: (transfer: PixRecentTransfer) => void;
  onConfirmPix: (transfer: PixRecentTransfer) => void;
};

function TransferDetails({
  transfer,
  statusLabel,
}: {
  transfer: PixRecentTransfer;
  statusLabel: string;
}) {
  const recipient = pixMockData.contatos.find(
    (contact) => contact.conta.id === transfer.contaDestino,
  );
  const pixKey = recipient?.chaves[0]?.valor;
  return (
    <dl className="mt-5 grid min-w-0 grid-cols-1 gap-4 rounded-2xl bg-surface/60 p-4 sm:grid-cols-2 lg:grid-cols-3">
      <div className="min-w-0">
        <dt className="text-xs font-medium text-muted-foreground">
          Destinatário
        </dt>
        <dd className="mt-1 break-words text-sm font-semibold">
          {transfer.destinatarioNome}
        </dd>
      </div>
      <div className="min-w-0">
        <dt className="text-xs font-medium text-muted-foreground">Chave Pix</dt>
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
      <div className="min-w-0">
        <dt className="text-xs font-medium text-muted-foreground">Descrição</dt>
        <dd className="mt-1 break-words text-sm font-semibold">
          {transfer.descricao}
        </dd>
      </div>
      <div className="min-w-0">
        <dt className="text-xs font-medium text-muted-foreground">
          Data e horário da solicitação
        </dt>
        <dd className="mt-1 text-sm font-semibold">
          {formatDateTime(transfer.dataHoraSolicitacao)}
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
  onCancelVerification,
  onReviewVerification,
  onCancelConfirmation,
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
          </div>
        </div>

        {verificationTransfers.length > 0 ? (
          <ul className="mt-3 space-y-3">
            {verificationTransfers.map((transfer) => {
              const riskClassification =
                transfer.simulacaoAltoRisco
                  ? "Alto (simulação de demonstração)"
                  : "Baixo (simulação de demonstração)";

              return (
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
                          {riskClassification}
                        </p>
                      </div>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      {transfer.origem === "SIMULADA" ? (
                        <span className="inline-flex items-center rounded-full bg-primary/10 px-2.5 py-1 text-xs font-medium text-primary">
                          Simulação de demonstração
                        </span>
                      ) : null}
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-100 px-2.5 py-1 text-xs font-medium text-amber-900">
                        <AlertTriangle aria-hidden="true" className="size-3.5" />
                        Pendente
                      </span>
                    </div>
                  </div>

                  <TransferDetails
                    transfer={transfer}
                    statusLabel="Aguardando verificação"
                  />

                  <p className="mt-4 rounded-2xl border border-primary/10 bg-primary/5 p-3.5 text-xs leading-5 text-muted-foreground">
                    Esta operação demonstrativa aguarda verificação antes da
                    confirmação. Aprovar a verificação não conclui o Pix; a
                    confirmação final ainda será necessária. Nenhuma ação
                    demonstrativa chama a API ou movimenta saldo real.
                  </p>

                  <div className="mt-5 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
                    <Button
                      type="button"
                      variant="destructive"
                      onClick={() => onCancelVerification(transfer)}
                      className="min-h-11 w-full sm:w-auto"
                    >
                      Cancelar Pix
                    </Button>
                    <Button
                      type="button"
                      onClick={() => onReviewVerification(transfer)}
                      className="min-h-11 w-full sm:w-auto"
                    >
                      Aprovar verificação e continuar
                      <ArrowRight aria-hidden="true" />
                    </Button>
                  </div>
                </li>
              );
            })}
          </ul>
        ) : (
          <div className="mt-3 flex items-center gap-3 rounded-2xl border border-dashed border-border bg-white p-5 text-sm text-muted-foreground">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-surface text-primary">
              <CirclePause aria-hidden="true" className="size-5" />
            </span>
            Nenhum Pix aguardando verificação.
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
              Pix aprovados na verificação que ainda aguardam sua confirmação.
            </p>
          </div>
          <ul className="mt-3 space-y-3">
            {confirmationTransfers.map((transfer) => (
              <li
                key={transfer.id}
                className="rounded-3xl border border-[#d9d08a] bg-white p-5 shadow-sm sm:p-6"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h3 className="text-sm font-semibold">
                      Pix aguardando confirmação
                    </h3>
                    {transfer.origem === "SIMULADA" ? (
                      <p className="mt-1 text-xs font-medium text-primary">
                        Simulação de demonstração
                      </p>
                    ) : null}
                  </div>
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
                  A verificação demonstrativa foi aprovada. O Pix ainda não
                  foi concluído e precisa da sua confirmação final. Nenhuma
                  operação real foi enviada à API.
                </p>
                <div className="mt-5 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
                  <Button
                    type="button"
                    variant="destructive"
                    onClick={() => onCancelConfirmation(transfer)}
                    className="min-h-11 w-full sm:w-auto"
                  >
                    Cancelar Pix
                  </Button>
                  <Button
                    type="button"
                    onClick={() => onConfirmPix(transfer)}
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
