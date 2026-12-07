import { AlertTriangle, ArrowRight, CirclePause } from "lucide-react";
import { Button } from "@/components/ui/button";
import { formatCurrency, formatDateTime } from "@/features/pix/pixFormatting";
import { pixMockData, type PixRecentTransfer } from "@/mocks/pixMockData";
import { securityMockData } from "@/mocks/securityMockData";

type PendingVerificationsProps = {
  transfers: PixRecentTransfer[];
  onCancel: (transfer: PixRecentTransfer) => void;
  onProceed: (transfer: PixRecentTransfer) => void;
};

export function PendingVerifications({
  transfers,
  onCancel,
  onProceed,
}: PendingVerificationsProps) {
  return (
    <section aria-labelledby="pending-verifications-title">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <div>
          <h2
            id="pending-verifications-title"
            className="text-lg font-semibold tracking-tight"
          >
            Aguardando verificação{" "}
            <span className="text-muted-foreground">({transfers.length})</span>
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Operações demonstrativas que precisam da sua revisão.
          </p>
        </div>
      </div>

      {transfers.length > 0 ? (
        <ul className="mt-3 space-y-3">
          {transfers.map((transfer) => {
            const recipient = pixMockData.contatos.find(
              (contact) => contact.conta.id === transfer.contaDestino,
            );
            const reasons =
              securityMockData.pauseReasons[transfer.id] ?? [];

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
                        Pix com Pausa · aguardando verificação
                      </h3>
                      <p className="mt-1 text-xs text-muted-foreground">
                        Solicitação demonstrativa
                      </p>
                    </div>
                  </div>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-100 px-2.5 py-1 text-xs font-medium text-amber-900">
                    <AlertTriangle aria-hidden="true" className="size-3.5" />
                    Pendente
                  </span>
                </div>

                <dl className="mt-5 grid gap-4 rounded-2xl bg-surface/60 p-4 sm:grid-cols-2 lg:grid-cols-4">
                  <div>
                    <dt className="text-xs font-medium text-muted-foreground">
                      Destinatário
                    </dt>
                    <dd className="mt-1 text-sm font-semibold">
                      {transfer.destinatarioNome}
                    </dd>
                  </div>
                  {recipient ? (
                    <div>
                      <dt className="text-xs font-medium text-muted-foreground">
                        Conta de destino
                      </dt>
                      <dd className="mt-1 text-sm font-semibold">
                        Ag. {recipient.conta.agencia} · {recipient.conta.numero}
                      </dd>
                    </div>
                  ) : null}
                  <div>
                    <dt className="text-xs font-medium text-muted-foreground">
                      Data e horário
                    </dt>
                    <dd className="mt-1 text-sm font-semibold">
                      {formatDateTime(transfer.dataHoraSolicitacao)}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs font-medium text-muted-foreground">
                      Valor
                    </dt>
                    <dd className="mt-1 text-sm font-semibold">
                      {formatCurrency(transfer.valor)}
                    </dd>
                  </div>
                </dl>

                {reasons.length > 0 ? (
                  <div className="mt-4">
                    <p className="text-xs font-semibold text-foreground">
                      Motivos demonstrativos da pausa
                    </p>
                    <ul className="mt-2 grid gap-2 sm:grid-cols-2">
                      {reasons.map((reason) => (
                        <li
                          key={reason}
                          className="flex items-start gap-2 text-xs leading-5 text-muted-foreground"
                        >
                          <span
                            aria-hidden="true"
                            className="mt-1.5 size-1.5 shrink-0 rounded-full bg-amber-600"
                          />
                          {reason}
                        </li>
                      ))}
                    </ul>
                  </div>
                ) : null}

                <p className="mt-4 rounded-2xl border border-primary/10 bg-primary/5 p-3.5 text-xs leading-5 text-muted-foreground">
                  Revise os dados antes de decidir. Cancelar encerra esta
                  demonstração; prosseguir abre uma confirmação final. Nenhuma
                  ação movimenta saldo real.
                </p>

                <div className="mt-5 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
                  <Button
                    type="button"
                    variant="destructive"
                    onClick={() => onCancel(transfer)}
                    className="min-h-11 w-full sm:w-auto"
                  >
                    Cancelar transação
                  </Button>
                  <Button
                    type="button"
                    onClick={() => onProceed(transfer)}
                    className="min-h-11 w-full sm:w-auto"
                  >
                    Prosseguir com o Pix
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
          Nenhuma transação aguardando verificação.
        </div>
      )}
    </section>
  );
}
