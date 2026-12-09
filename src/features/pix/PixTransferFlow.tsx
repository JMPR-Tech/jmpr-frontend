"use client";

import { useState } from "react";
import type { FormEvent } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  CircleHelp,
  Info,
  ShieldCheck,
  UserRound,
  XCircle,
} from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import { usePreferences } from "@/components/preferences/PreferencesProvider";
import { PixProgress } from "@/features/pix/PixProgress";
import { accountMockData } from "@/mocks/accountMockData";
import {
  findPixRecipientByKey,
  pixMockData,
  type PixRecipient,
  type StatusPix,
  type TransacaoPix,
} from "@/mocks/pixMockData";

const currencyFormatter = new Intl.NumberFormat("pt-BR", {
  style: "currency",
  currency: "BRL",
});
const amountInputFormatter = new Intl.NumberFormat("pt-BR", {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});
const dateTimeFormatter = new Intl.DateTimeFormat("pt-BR", {
  dateStyle: "long",
  timeStyle: "short",
});

function formatCurrency(value: number) {
  return currencyFormatter.format(value);
}

function formatDateTime(value: string) {
  return dateTimeFormatter.format(new Date(value));
}

function parseAmount(value: string) {
  const normalized = value.replaceAll(".", "").replace(",", ".");
  if (!normalized || !/^\d+(?:\.\d{1,2})?$/.test(normalized)) return null;
  const [whole, fraction = ""] = normalized.split(".");
  return Number(whole) * 100 + Number(fraction.padEnd(2, "0").slice(0, 2));
}

function formatAmountInput(value: string) {
  const digits = value.replace(/\D/g, "").slice(0, 12);

  if (!digits) {
    return "";
  }

  return amountInputFormatter.format(Number(digits) / 100);
}

function getKeyError(value: string) {
  if (!value.trim()) {
    return "";
  }

  if (!findPixRecipientByKey(value)) {
    return "Digite uma chave válida associada a um contato da demonstração.";
  }

  return "";
}

function getRecipientAccountLabel(recipient: PixRecipient) {
  return `Agência ${recipient.conta.agencia} · Conta ${recipient.conta.numero}`;
}

function DataSummary({
  recipient,
  amount,
  description,
}: {
  recipient: PixRecipient;
  amount: number;
  description: string;
}) {
  return (
    <dl className="mt-5 divide-y divide-border">
      <div className="flex flex-wrap justify-between gap-2 py-4">
        <dt className="text-sm text-muted-foreground">Destinatário</dt>
        <dd className="text-right text-sm font-semibold">{recipient.nome}</dd>
        <dd className="w-full text-right text-xs text-muted-foreground">
          {getRecipientAccountLabel(recipient)}
        </dd>
      </div>
      <div className="flex flex-wrap justify-between gap-2 py-4">
        <dt className="text-sm text-muted-foreground">Conta de origem</dt>
        <dd className="text-right text-sm font-semibold">
          Jumper Guard · agência {accountMockData.demonstration.agency} ·
          conta {accountMockData.account.numeroConta}
        </dd>
      </div>
      <div className="flex justify-between gap-2 py-4">
        <dt className="text-sm text-muted-foreground">Valor</dt>
        <dd className="text-sm font-semibold">{formatCurrency(amount)}</dd>
      </div>
      {description ? (
        <div className="flex flex-wrap justify-between gap-2 py-4">
          <dt className="text-sm text-muted-foreground">Descrição</dt>
          <dd className="max-w-[70%] text-right text-sm font-semibold">
            {description}
          </dd>
        </div>
      ) : null}
    </dl>
  );
}

function StatusDetails({
  transaction,
  recipient,
}: {
  transaction: TransacaoPix;
  recipient: PixRecipient;
}) {
  return (
    <dl className="mt-5 grid gap-4 rounded-xl bg-[#D9EAE6]/45 p-4 sm:grid-cols-2">
      <div>
        <dt className="text-xs font-medium text-muted-foreground">Valor</dt>
        <dd className="mt-1 text-lg font-semibold">
          {formatCurrency(transaction.valor)}
        </dd>
      </div>
      <div>
        <dt className="text-xs font-medium text-muted-foreground">
          Destinatário
        </dt>
        <dd className="mt-1 text-sm font-semibold">{recipient.nome}</dd>
      </div>
      <div>
        <dt className="text-xs font-medium text-muted-foreground">
          Conta de destino
        </dt>
        <dd className="mt-1 text-sm font-semibold">{recipient.conta.numero}</dd>
      </div>
      <div>
        <dt className="text-xs font-medium text-muted-foreground">
          {transaction.dataHoraConfirmacao
            ? "Data e horário da confirmação"
            : "Data e horário da solicitação"}
        </dt>
        <dd className="mt-1 text-sm font-semibold">
          {formatDateTime(
            transaction.dataHoraConfirmacao ??
              transaction.dataHoraSolicitacao,
          )}
        </dd>
      </div>
    </dl>
  );
}

export function PixTransferFlow() {
  const [currentStep, setCurrentStep] = useState(0);
  const [keyValue, setKeyValue] = useState("");
  const [amountValue, setAmountValue] = useState("");
  const [description, setDescription] = useState("");
  const [selectedRecipientId, setSelectedRecipientId] = useState<string | null>(
    null,
  );
  const [transaction, setTransaction] = useState<TransacaoPix | null>(null);
  const [cancelled, setCancelled] = useState(false);
  const { pixPauseEnabled } = usePreferences();

  const recipient =
    pixMockData.contatos.find(
      (contact) => contact.id === selectedRecipientId,
    ) ?? null;
  const amountCents = parseAmount(amountValue);
  const amount = amountCents === null ? 0 : amountCents / 100;
  const isHighRisk = amount >= pixMockData.risk.highRiskAmountThreshold;
  const pauseHighRiskTransfer = isHighRisk && pixPauseEnabled;
  const keyError = getKeyError(keyValue);
  const amountError =
    amountValue && amountCents === null
      ? "Use no máximo duas casas decimais."
      : amountValue && amountCents !== null && amountCents <= 0
        ? "O valor deve ser maior que zero."
        : amountValue && amountCents !== null && amountCents > 5_000_000
          ? "O valor excede o máximo permitido."
          : "";
  const canContinue =
    Boolean(recipient) &&
    amountCents !== null &&
    amountCents > 0 &&
    amountCents <= 5_000_000 &&
    !keyError &&
    !amountError;

  function updateKey(value: string) {
    setKeyValue(value);
    setSelectedRecipientId(findPixRecipientByKey(value)?.id ?? null);
  }

  function selectRecipient(selected: PixRecipient) {
    setKeyValue(selected.chaves[0].valor);
    setSelectedRecipientId(selected.id);
  }

  function continueToSummary(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (canContinue) {
      setCurrentStep(1);
    }
  }

  function createTransfer(status: StatusPix) {
    if (!recipient || amount <= 0) {
      return;
    }

    const requestedAt = new Date().toISOString();
    setTransaction({
      id: `pix-demo-${Date.now()}`,
      contaOrigem: accountMockData.account.id,
      contaDestino: recipient.conta.id,
      valor: amount,
      descricao: description.trim(),
      status,
      dataHoraSolicitacao: requestedAt,
      dataHoraConfirmacao:
        status === "CONCLUIDA" ? requestedAt : null,
    });
    setCancelled(false);
    setCurrentStep(3);
  }

  function confirmTransfer() {
    setTransaction((current) =>
      current
        ? {
            ...current,
            status: "CONCLUIDA",
            dataHoraConfirmacao: new Date().toISOString(),
          }
        : current,
    );
  }

  function resetFlow() {
    setCurrentStep(0);
    setKeyValue("");
    setAmountValue("");
    setDescription("");
    setSelectedRecipientId(null);
    setTransaction(null);
    setCancelled(false);
  }

  function renderStatus(status: StatusPix | undefined) {
    if (cancelled) {
      return (
        <div className="rounded-2xl bg-white p-5 sm:p-7">
          <div className="flex size-10 items-center justify-center text-muted-foreground">
            <XCircle aria-hidden="true" className="size-7" />
          </div>
          <h2 className="mt-5 text-xl font-semibold tracking-tight">
            Solicitação cancelada
          </h2>
          <p className="mt-2 text-sm leading-6 text-muted-foreground">
            A demonstração foi encerrada. Nenhum saldo foi movimentado.
          </p>
          <Button
            type="button"
            onClick={resetFlow}
            className="mt-6 min-h-11 w-full sm:w-auto"
          >
            Voltar ao início
          </Button>
        </div>
      );
    }

    if (!transaction || !recipient || !status) {
      return null;
    }

    if (status === "AGUARDANDO_CONFIRMACAO") {
      return (
        <div className="rounded-2xl bg-white p-5 sm:p-7">
          <div className="flex size-10 items-center justify-center text-amber-700">
            <CircleHelp aria-hidden="true" className="size-7" />
          </div>
          <h2 className="mt-5 text-xl font-semibold tracking-tight">
            Transferência aguardando confirmação
          </h2>
          <p className="mt-2 text-sm leading-6 text-muted-foreground">
            Revise os dados abaixo. A transferência só será marcada como
            concluída após sua confirmação; esta demonstração não movimenta
            saldos.
          </p>
          <StatusDetails transaction={transaction} recipient={recipient} />
          <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                setCancelled(true);
                setTransaction(null);
              }}
              className="min-h-11 w-full sm:w-auto"
            >
              Cancelar solicitação
            </Button>
            <Button
              type="button"
              onClick={confirmTransfer}
              className="min-h-11 w-full sm:w-auto"
            >
              <Check aria-hidden="true" />
              Confirmar transferência
            </Button>
          </div>
        </div>
      );
    }

    return (
      <div className="rounded-2xl bg-white p-5 sm:p-7">
        <div className="flex size-10 items-center justify-center text-primary">
          <CheckCircle2 aria-hidden="true" className="size-7" />
        </div>
        <h2 className="mt-5 text-xl font-semibold tracking-tight">
          Transferência concluída
        </h2>
        <p className="mt-2 text-sm leading-6 text-muted-foreground">
          Confirmação registrada nesta demonstração. Nenhum saldo real foi
          alterado.
        </p>
        <StatusDetails transaction={transaction} recipient={recipient} />
        <div className="mt-6 flex flex-col gap-3 sm:flex-row">
          <Button
            type="button"
            onClick={resetFlow}
            className="min-h-11 w-full sm:w-auto"
          >
            Voltar ao início
          </Button>
          <Link
            href="/extrato"
            className={buttonVariants({
              variant: "outline",
              className: "min-h-11 w-full sm:w-auto",
            })}
          >
            Acessar extrato
          </Link>
        </div>
      </div>
    );
  }

  return (
    <section
      aria-label="Fluxo de transferência Pix"
      className="rounded-2xl bg-white p-5 sm:p-7"
    >
      <PixProgress currentStep={currentStep} />

      {currentStep === 0 ? (
        <form onSubmit={continueToSummary}>
          <div className="rounded-xl bg-[#D9EAE6]/45 p-4">
            <div>
              <h2 className="text-sm font-semibold">Pix com análise de risco</h2>
              <p className="mt-1 text-xs leading-5 text-muted-foreground">
                Simulação visual local, sem consulta à rede Pix ou avaliação em
                tempo real.
              </p>
            </div>
          </div>

          <div className="mt-6">
            <h2 className="text-lg font-semibold tracking-tight">
              Para quem você quer transferir?
            </h2>
            <label
              htmlFor="pix-key"
              className="mb-1.5 mt-4 block text-sm font-medium"
            >
              Digite uma chave demonstrativa
            </label>
            <input
              id="pix-key"
              type="text"
              autoComplete="off"
              value={keyValue}
              onChange={(event) => updateKey(event.target.value)}
              placeholder="CPF, e-mail ou telefone"
              aria-invalid={Boolean(keyError)}
              aria-describedby="pix-key-hint pix-key-feedback"
              className="min-h-12 w-full rounded-lg border border-black/15 bg-white px-4 text-sm outline-none transition focus-visible:ring-2 focus-visible:ring-ring aria-invalid:border-destructive"
            />
            <p id="pix-key-hint" className="mt-2 text-xs text-muted-foreground">
              Chave de demonstração: localiza apenas os contatos fictícios
              abaixo; não é consultada na rede Pix.
            </p>
            <p
              id="pix-key-feedback"
              role={keyError ? "alert" : "status"}
              aria-live="polite"
              className={`mt-1 min-h-5 text-xs ${
                keyError
                  ? "text-destructive"
                  : recipient
                    ? "font-medium text-emerald-700"
                    : "text-muted-foreground"
              }`}
            >
              {keyError ||
                (recipient
                  ? `${recipient.nome} · contato demonstrativo identificado`
                  : "")}
            </p>

            <div className="mt-3">
              <p className="text-xs font-semibold text-muted-foreground">
                Ou selecione um contato
              </p>
              <div className="mt-2 flex flex-wrap gap-2">
                {pixMockData.contatos.map((contact) => {
                  const isSelected = selectedRecipientId === contact.id;

                  return (
                    <button
                      key={contact.id}
                      type="button"
                      aria-pressed={isSelected}
                      onClick={() => selectRecipient(contact)}
                      className={`inline-flex min-h-10 items-center gap-2 rounded-lg border px-3.5 text-sm font-medium transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                        isSelected
                          ? "border-primary bg-primary/10 text-primary"
                          : "border-black/15 bg-white hover:border-primary/40 hover:bg-[#D9EAE6]/40"
                      }`}
                    >
                      <UserRound aria-hidden="true" className="size-4" />
                      {contact.nome}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="mt-6 grid min-w-0 gap-5 sm:grid-cols-2">
            <div className="min-w-0">
              <label
                htmlFor="pix-amount"
                className="mb-1.5 block text-sm font-medium"
              >
                Valor
              </label>
              <div className="flex min-h-12 w-full min-w-0 items-center rounded-lg border border-black/15 bg-white focus-within:ring-2 focus-within:ring-ring">
                <span className="pl-4 text-sm font-semibold text-muted-foreground">
                  R$
                </span>
                <input
                  id="pix-amount"
                  type="text"
                  inputMode="decimal"
                  autoComplete="off"
                  value={amountValue}
                  onChange={(event) =>
                    setAmountValue(formatAmountInput(event.target.value))
                  }
                  placeholder="0,00"
                  aria-invalid={Boolean(amountError)}
                  aria-describedby={amountError ? "pix-amount-error pix-amount-hint" : "pix-amount-hint"}
                  className="min-w-0 w-full flex-1 bg-transparent px-2 py-3 text-sm outline-none"
                />
              </div>
              <p id="pix-amount-hint" className="mt-2 text-xs text-muted-foreground">
                Informe um valor maior que zero.
              </p>
              {amountError ? (
                <p id="pix-amount-error" role="alert" className="mt-1 text-xs text-destructive">
                  {amountError}
                </p>
              ) : null}
            </div>

            <div className="min-w-0">
              <label
                htmlFor="pix-description"
                className="mb-1.5 block text-sm font-medium"
              >
                Descrição <span className="font-normal text-muted-foreground">(opcional)</span>
              </label>
              <input
                id="pix-description"
                type="text"
                maxLength={100}
                value={description}
                onChange={(event) => setDescription(event.target.value)}
                placeholder="Ex.: aluguel de dezembro"
                className="min-h-12 w-full rounded-lg border border-black/15 bg-white px-4 text-sm outline-none transition focus-visible:ring-2 focus-visible:ring-ring"
              />
            </div>
          </div>

          <div className="mt-6 rounded-xl bg-[#D9EAE6]/45 p-4">
            <p className="text-sm leading-5">
              <span className="font-medium">Conta de origem</span>
              <span className="mt-1 block text-xs text-muted-foreground">
                Jumper Guard · agência {accountMockData.demonstration.agency} ·
                conta {accountMockData.account.numeroConta}
              </span>
            </p>
          </div>

          <div className="mt-6 flex justify-end">
            <Button
              type="submit"
              disabled={!canContinue}
              className="min-h-11 w-full sm:w-auto"
            >
              Continuar
              <ArrowRight aria-hidden="true" />
            </Button>
          </div>
        </form>
      ) : null}

      {currentStep === 1 && recipient ? (
        <div>
          <div className="flex items-center gap-3">
            <span className="flex size-8 items-center justify-center text-primary">
              <Info aria-hidden="true" className="size-5" />
            </span>
            <div>
              <h2 className="text-lg font-semibold tracking-tight">
                Confira os dados da transferência
              </h2>
              <p className="mt-1 text-sm text-muted-foreground">
                Revise antes de seguir para a análise demonstrativa.
              </p>
            </div>
          </div>
          <DataSummary
            recipient={recipient}
            amount={amount}
            description={description.trim()}
          />
          <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-between">
            <Button
              type="button"
              variant="outline"
              onClick={() => setCurrentStep(0)}
              className="min-h-11 w-full sm:w-auto"
            >
              <ArrowLeft aria-hidden="true" />
              Voltar
            </Button>
            <Button
              type="button"
              onClick={() => setCurrentStep(2)}
              className="min-h-11 w-full sm:w-auto"
            >
              Confirmar dados
              <ArrowRight aria-hidden="true" />
            </Button>
          </div>
        </div>
      ) : null}

      {currentStep === 2 ? (
        <div>
          <div
            className={`rounded-xl border-l-4 bg-white p-4 ${
              isHighRisk
                ? "border-amber-500 text-foreground"
                : "border-primary text-foreground"
            }`}
          >
            <span className={isHighRisk ? "text-amber-700" : "text-primary"}>
              {isHighRisk ? (
                <AlertTriangle aria-hidden="true" className="size-5" />
              ) : (
                <ShieldCheck aria-hidden="true" className="size-5" />
              )}
            </span>
            <h2 className="mt-4 text-lg font-semibold">
              {isHighRisk
                ? "Atenção: risco demonstrativo elevado"
                : "Baixo risco demonstrativo"}
            </h2>
            <p className="mt-2 text-sm leading-6">
              {isHighRisk
                ? pauseHighRiskTransfer
                  ? "Pela regra local da demonstração, valores a partir de R$ 1.000,00 aguardam sua confirmação final. Nenhuma movimentação foi feita."
                  : "Pix com Pausa está desativado. Após sua confirmação, a transferência será concluída diretamente nesta demonstração, sem movimentar saldo real."
                : "Pela regra local da demonstração, este valor está no cenário de baixo risco. Você ainda revisará e confirmará a solicitação na próxima etapa."}
            </p>
            <p className="mt-3 text-xs leading-5 opacity-80">
              Simulação local ilustrativa; não é uma avaliação em tempo real e
              não utiliza serviço externo ou modelo de Machine Learning.
            </p>
          </div>
          {recipient ? (
            <DataSummary
              recipient={recipient}
              amount={amount}
              description={description.trim()}
            />
          ) : null}
          <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-between">
            <Button
              type="button"
              variant="outline"
              onClick={() => setCurrentStep(1)}
              className="min-h-11 w-full sm:w-auto"
            >
              <ArrowLeft aria-hidden="true" />
              Voltar
            </Button>
            <div className="flex flex-col-reverse gap-3 sm:flex-row">
              {isHighRisk ? (
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    setCancelled(true);
                    setTransaction(null);
                    setCurrentStep(3);
                  }}
                  className="min-h-11 w-full sm:w-auto"
                >
                  {pauseHighRiskTransfer
                    ? "Cancelar solicitação"
                    : "Cancelar transferência"}
                </Button>
              ) : null}
              <Button
                type="button"
                onClick={() =>
                  createTransfer(
                    isHighRisk && !pixPauseEnabled
                      ? "CONCLUIDA"
                      : "AGUARDANDO_CONFIRMACAO",
                  )
                }
                className="min-h-11 w-full sm:w-auto"
              >
                {isHighRisk && !pixPauseEnabled
                  ? "Confirmar transferência"
                  : "Continuar para confirmação"}
                <ArrowRight aria-hidden="true" />
              </Button>
            </div>
          </div>
        </div>
      ) : null}

      {currentStep === 3 ? renderStatus(transaction?.status) : null}
    </section>
  );
}
