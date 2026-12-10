"use client";

import { useState, useSyncExternalStore } from "react";
import type { FormEvent } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Check,
  CheckCircle2,
  CircleHelp,
  Clock3,
  LoaderCircle,
  ShieldCheck,
  UserRound,
  WalletCards,
  XCircle,
} from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import { PixProgress } from "@/features/pix/PixProgress";
import {
  formatCurrency,
  formatDateTime,
  maskPixKey,
} from "@/features/pix/pixFormatting";
import { accountMockData } from "@/mocks/accountMockData";
import {
  findPixRecipientByKey,
  pixMockData,
  type PixKeyType,
  type PixRecipient,
  type StatusPix,
  type TransacaoPix,
} from "@/mocks/pixMockData";
import {
  getLocalPixTransfersSnapshot,
  getServerPixTransfersSnapshot,
  subscribeToLocalPixTransfers,
} from "@/features/pix/pixLocalTransfers";
import { pixRiskSimulationEnabled } from "@/features/pix/pixRiskSimulation";

const amountInputFormatter = new Intl.NumberFormat("pt-BR", {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

type PixTransferFlowProps = {
  onTransferChange: (transaction: TransacaoPix, recipientName: string) => void;
};

function parseAmount(value: string) {
  if (!value) {
    return 0;
  }

  return Number(value.replaceAll(".", "").replace(",", "."));
}

function formatAmountInput(value: string) {
  const digits = value.replace(/\D/g, "").slice(0, 12);

  if (!digits) {
    return "";
  }

  return amountInputFormatter.format(Number(digits) / 100);
}

function getRecipientAccountLabel(recipient: PixRecipient) {
  return `Agência ${recipient.conta.agencia} · Conta ${recipient.conta.numero}`;
}

function TransferDetails({
  transaction,
  recipient,
  keyValue,
  keyType,
  riskLabel,
}: {
  transaction: TransacaoPix;
  recipient: PixRecipient;
  keyValue: string;
  keyType: PixKeyType;
  riskLabel: string;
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
        <dt className="text-sm text-muted-foreground">Chave Pix</dt>
        <dd className="text-right text-sm font-semibold">
          {maskPixKey(keyValue, keyType)}
        </dd>
      </div>
      <div className="flex justify-between gap-2 py-4">
        <dt className="text-sm text-muted-foreground">Valor</dt>
        <dd className="text-sm font-semibold">
          {formatCurrency(transaction.valor)}
        </dd>
      </div>
      <div className="flex flex-wrap justify-between gap-2 py-4">
        <dt className="text-sm text-muted-foreground">Descrição</dt>
        <dd className="max-w-[70%] text-right text-sm font-semibold">
          {transaction.descricao || "Sem descrição"}
        </dd>
      </div>
      <div className="flex justify-between gap-2 py-4">
        <dt className="text-sm text-muted-foreground">Classificação de risco</dt>
        <dd className="text-sm font-semibold">{riskLabel}</dd>
      </div>
      <div className="flex justify-between gap-2 py-4">
        <dt className="text-sm text-muted-foreground">Data e horário</dt>
        <dd className="text-right text-sm font-semibold">
          {formatDateTime(transaction.dataHoraSolicitacao)}
        </dd>
      </div>
    </dl>
  );
}

export function PixTransferFlow({
  onTransferChange,
}: PixTransferFlowProps) {
  const [currentStep, setCurrentStep] = useState(0);
  const [keyType, setKeyType] = useState<PixKeyType>("CPF");
  const [keyValue, setKeyValue] = useState("");
  const [amountValue, setAmountValue] = useState("");
  const [description, setDescription] = useState("");
  const [selectedRecipientId, setSelectedRecipientId] = useState<string | null>(
    null,
  );
  const [draftTransaction, setTransaction] = useState<TransacaoPix | null>(
    null,
  );
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [showValidationErrors, setShowValidationErrors] = useState(false);
  const storedTransfers = useSyncExternalStore(
    subscribeToLocalPixTransfers,
    getLocalPixTransfersSnapshot,
    getServerPixTransfersSnapshot,
  );

  const recipient =
    pixMockData.contatos.find(
      (contact) => contact.id === selectedRecipientId,
    ) ?? null;
  const amount = parseAmount(amountValue);
  const isHighRisk =
    pixRiskSimulationEnabled ||
    amount >= pixMockData.risk.highRiskAmountThreshold;
  const riskLabel = isHighRisk
    ? "Alto (simulação de demonstração)"
    : "Baixo (simulação de demonstração)";
  const transaction = draftTransaction
    ? storedTransfers.find((transfer) => transfer.id === draftTransaction.id) ??
      draftTransaction
    : null;
  const visibleStep =
    transaction?.status === "CONCLUIDA" ||
    transaction?.status === "CANCELADA"
      ? 3
      : isHighRisk &&
          transaction?.status === "AGUARDANDO_CONFIRMACAO" &&
          currentStep === 1
        ? 2
        : currentStep;
  const matchedRecipient = findPixRecipientByKey(keyValue, keyType);
  const keyError = keyValue.trim()
    ? matchedRecipient
      ? ""
      : "Digite uma chave válida para o tipo selecionado."
    : showValidationErrors
      ? "Informe uma chave Pix."
      : "";
  const amountError =
    showValidationErrors && amount <= 0
      ? "Informe um valor maior que zero."
      : "";
  const canContinue = Boolean(matchedRecipient) && amount > 0;

  function updateKey(value: string) {
    setKeyValue(value);
    setSelectedRecipientId(findPixRecipientByKey(value, keyType)?.id ?? null);
  }

  function updateKeyType(value: PixKeyType) {
    setKeyType(value);
    setKeyValue("");
    setSelectedRecipientId(null);
  }

  function selectRecipient(selected: PixRecipient) {
    const key =
      selected.chaves.find((candidate) => candidate.tipo === keyType) ??
      selected.chaves[0];
    setKeyType(key.tipo);
    setKeyValue(key.valor);
    setSelectedRecipientId(selected.id);
  }

  function createTransfer(status: StatusPix) {
    if (!matchedRecipient || amount <= 0) {
      return null;
    }

    const requestedAt = new Date().toISOString();
    const createdTransaction: TransacaoPix = {
      id: `pix-demo-${Date.now()}`,
      contaOrigem: accountMockData.account.id,
      contaDestino: matchedRecipient.conta.id,
      valor: amount,
      descricao: description.trim(),
      status,
      dataHoraSolicitacao: requestedAt,
      dataHoraConfirmacao: null,
      origem: "SIMULADA",
      simulacaoAltoRisco: status === "AGUARDANDO_VERIFICACAO",
    };

    setTransaction(createdTransaction);
    onTransferChange(createdTransaction, matchedRecipient.nome);
    return createdTransaction;
  }

  function startAnalysis(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setShowValidationErrors(true);

    if (!canContinue || isAnalyzing) {
      return;
    }

    setIsAnalyzing(true);
    setCurrentStep(1);
    window.setTimeout(() => {
      const createdTransaction = createTransfer(
        isHighRisk ? "AGUARDANDO_VERIFICACAO" : "AGUARDANDO_CONFIRMACAO",
      );
      if (!createdTransaction) {
        setCurrentStep(0);
      }
      setIsAnalyzing(false);
    }, 1200);
  }

  function updateTransaction(status: StatusPix) {
    if (!transaction || !recipient) {
      return;
    }

    const updatedTransaction: TransacaoPix = {
      ...transaction,
      status,
      dataHoraConfirmacao:
        status === "CONCLUIDA" ? new Date().toISOString() : null,
    };
    setTransaction(updatedTransaction);
    onTransferChange(updatedTransaction, recipient.nome);
  }

  function confirmTransfer() {
    updateTransaction("CONCLUIDA");
    setCurrentStep(3);
  }

  function cancelTransfer() {
    updateTransaction("CANCELADA");
    setCurrentStep(3);
  }

  function resetFlow() {
    setCurrentStep(0);
    setKeyType("CPF");
    setKeyValue("");
    setAmountValue("");
    setDescription("");
    setSelectedRecipientId(null);
    setTransaction(null);
    setShowValidationErrors(false);
  }

  return (
    <section
      aria-label="Fluxo de transferência Pix"
      className="min-w-0 rounded-3xl border border-border bg-white p-5 shadow-sm sm:p-8"
    >
      <PixProgress currentStep={visibleStep} />

      {visibleStep === 0 ? (
        <form noValidate onSubmit={startAnalysis}>
          <div className="flex items-start gap-3 rounded-2xl border border-primary/15 bg-primary/5 p-4">
            <span className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <ShieldCheck aria-hidden="true" className="size-5" />
            </span>
            <div>
              <h2 className="text-sm font-semibold">
                Pix protegido com análise de risco
              </h2>
              <p className="mt-1 text-xs leading-5 text-muted-foreground">
                Esta análise é uma demonstração local e não representa uma
                classificação real de um modelo de Machine Learning.
              </p>
            </div>
          </div>

          <div className="mt-6">
            <h2 className="text-lg font-semibold tracking-tight">
              Para quem você quer transferir?
            </h2>
            <div className="mt-4 grid gap-4 sm:grid-cols-[minmax(0,0.65fr)_minmax(0,1.35fr)]">
              <div className="min-w-0">
                <label
                  htmlFor="pix-key-type"
                  className="mb-1.5 block text-xs font-semibold text-muted-foreground"
                >
                  Tipo de chave Pix
                </label>
                <select
                  id="pix-key-type"
                  value={keyType}
                  onChange={(event) =>
                    updateKeyType(event.target.value as PixKeyType)
                  }
                  className="min-h-11 w-full rounded-xl border border-border bg-white px-3 text-sm text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <option value="CPF">CPF</option>
                  <option value="E-MAIL">E-mail</option>
                  <option value="TELEFONE">Celular</option>
                </select>
              </div>
              <div className="min-w-0">
                <label
                  htmlFor="pix-key"
                  className="mb-1.5 block text-xs font-semibold text-muted-foreground"
                >
                  Chave Pix
                </label>
                <input
                  id="pix-key"
                  type="text"
                  autoComplete="off"
                  value={keyValue}
                  onChange={(event) => updateKey(event.target.value)}
                  placeholder={
                    keyType === "CPF"
                      ? "000.000.000-00"
                      : keyType === "E-MAIL"
                        ? "nome@exemplo.com"
                        : "(00) 90000-0000"
                  }
                  aria-invalid={Boolean(keyError)}
                  aria-describedby="pix-key-feedback"
                  className="min-h-11 w-full rounded-xl border border-border bg-white px-3 text-sm text-foreground outline-none transition focus-visible:ring-2 focus-visible:ring-ring aria-invalid:border-destructive"
                />
                <p
                  id="pix-key-feedback"
                  aria-live="polite"
                  className={`mt-2 min-h-5 text-xs ${
                    keyError
                      ? "text-destructive"
                      : matchedRecipient
                        ? "font-medium text-emerald-700"
                        : "text-muted-foreground"
                  }`}
                >
                  {keyError ||
                    (matchedRecipient
                      ? `${matchedRecipient.nome} · destinatário identificado`
                      : "Use uma chave de um contato.")}
                </p>
              </div>
            </div>

            <div className="mt-2">
              <p className="text-xs font-semibold text-muted-foreground">
                Sugestões de destinatários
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
                      className={`inline-flex min-h-10 items-center gap-2 rounded-full border px-3.5 text-sm font-medium transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                        isSelected
                          ? "border-primary bg-primary/10 text-primary"
                          : "border-border bg-white hover:border-primary/40 hover:bg-primary/5"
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
                className="mb-1.5 block text-xs font-semibold text-muted-foreground"
              >
                Valor
              </label>
              <div
                className={`flex min-h-11 w-full min-w-0 items-center rounded-xl border bg-white focus-within:ring-2 focus-within:ring-ring ${
                  amountError ? "border-destructive" : "border-border"
                }`}
              >
                <span className="pl-3 text-sm font-semibold text-muted-foreground">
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
                  aria-describedby="pix-amount-feedback"
                  className="w-full min-w-0 flex-1 bg-transparent px-2 py-2.5 text-sm text-foreground outline-none"
                />
              </div>
              <p
                id="pix-amount-feedback"
                className={`mt-2 min-h-5 text-xs ${
                  amountError ? "text-destructive" : "text-muted-foreground"
                }`}
              >
                {amountError || "Informe um valor maior que zero."}
              </p>
            </div>

            <div className="min-w-0">
              <label
                htmlFor="pix-description"
                className="mb-1.5 block text-xs font-semibold text-muted-foreground"
              >
                Descrição{" "}
                <span                 className="font-normal text-muted-foreground">
                  (opcional)
                </span>
              </label>
              <input
                id="pix-description"
                type="text"
                maxLength={100}
                value={description}
                onChange={(event) => setDescription(event.target.value)}
                placeholder="Ex.: pagamento"
                className="min-h-11 w-full rounded-xl border border-border bg-white px-3 text-sm text-foreground outline-none transition focus-visible:ring-2 focus-visible:ring-ring"
              />
            </div>
          </div>

          <div className="mt-6 flex items-start gap-3 rounded-2xl bg-surface/60 p-4">
            <WalletCards
              aria-hidden="true"
              className="mt-0.5 size-5 shrink-0 text-primary"
            />
            <p className="text-sm leading-5">
              <span className="font-medium">Conta de origem</span>
              <span className="mt-1 block text-xs text-muted-foreground">
                Jumper Guard · agência {accountMockData.demonstration.agency} ·
                conta {accountMockData.account.numeroConta}
              </span>
            </p>
          </div>

          <div className="mt-4 flex items-start gap-3 rounded-2xl bg-primary/5 p-4">
            <ShieldCheck
              aria-hidden="true"
              className="mt-0.5 size-5 shrink-0 text-primary"
            />
            <p className="text-sm leading-5 text-foreground">
              O Pix é analisado antes de sair da sua conta. Nenhum valor é
              enviado sem sua confirmação final.
            </p>
          </div>

          <div className="mt-6 flex justify-end">
            <Button
              type="submit"
              className="min-h-11 w-full sm:w-auto"
            >
              Continuar
              <ArrowRight aria-hidden="true" />
            </Button>
          </div>
        </form>
      ) : null}

      {visibleStep === 1 && isAnalyzing ? (
        <div
          role="status"
          aria-live="polite"
          className="flex min-h-72 flex-col items-center justify-center px-2 text-center"
        >
          <span className="flex size-16 items-center justify-center rounded-2xl bg-primary/10 text-primary">
            <LoaderCircle aria-hidden="true" className="size-8 animate-spin" />
          </span>
          <h2 className="mt-6 text-xl font-semibold tracking-tight">
            Analisando sua transferência
          </h2>
          <p className="mt-2 max-w-md text-sm leading-6 text-muted-foreground">
            Estamos verificando o destinatário e o valor. Leva só alguns
            segundos.
          </p>
        </div>
      ) : null}

      {visibleStep === 1 &&
      !isAnalyzing &&
      transaction?.status === "AGUARDANDO_CONFIRMACAO" &&
      recipient ? (
        <div>
          <div className="rounded-2xl border border-destructive/20 bg-destructive/5 p-5">
            <span className="flex size-11 items-center justify-center rounded-xl bg-destructive/10 text-destructive">
              <ShieldCheck aria-hidden="true" className="size-5" />
            </span>
            <h2 className="mt-4 text-lg font-semibold tracking-tight">
              Resultado da análise de risco
            </h2>
            <span className="mt-3 inline-flex rounded-full bg-destructive/10 px-3 py-1 text-sm font-semibold text-destructive">
              Risco Alto
            </span>
            <dl className="mt-4 grid gap-3 sm:grid-cols-3">
              <div>
                <dt className="text-xs font-medium text-muted-foreground">
                  Destinatário
                </dt>
                <dd className="mt-1 text-sm font-semibold">{recipient.nome}</dd>
              </div>
              <div>
                <dt className="text-xs font-medium text-muted-foreground">
                  Chave Pix
                </dt>
                <dd className="mt-1 text-sm font-semibold">
                  {maskPixKey(keyValue, keyType)}
                </dd>
              </div>
              <div>
                <dt className="text-xs font-medium text-muted-foreground">
                  Valor
                </dt>
                <dd className="mt-1 text-sm font-semibold">
                  {formatCurrency(transaction.valor)}
                </dd>
              </div>
            </dl>
          </div>

          <div className="mt-6 flex justify-end">
            <Button
              type="button"
              onClick={() => setCurrentStep(2)}
              className="min-h-11 w-full sm:w-auto"
            >
              Continuar para confirmação
              <ArrowRight aria-hidden="true" />
            </Button>
          </div>
        </div>
      ) : null}

      {visibleStep === 1 &&
      !isAnalyzing &&
      transaction?.status === "AGUARDANDO_VERIFICACAO" &&
      recipient ? (
        <div>
          <div className="flex items-start gap-3 rounded-2xl border border-[#d9d08a] bg-[#e8de88]/20 p-4 text-foreground">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-[#e8de88]/40 text-[#716715]">
              <Clock3 aria-hidden="true" className="size-5" />
            </span>
            <div>
              <h2 className="text-lg font-semibold">
                Aguardando verificação
              </h2>
              <p className="mt-1 text-sm leading-6">
                Identificamos características que exigem uma verificação
                adicional nesta transferência. Esta indicação é simulada para
                demonstração e não representa uma classificação real do modelo.
                O Pix foi pausado preventivamente: o dinheiro ainda não saiu da
                conta. Acesse a Central de Segurança para revisar a operação.
              </p>
            </div>
          </div>
          <TransferDetails
            transaction={transaction}
            recipient={recipient}
            keyValue={keyValue}
            keyType={keyType}
            riskLabel={riskLabel}
          />
          <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
            <Button
              type="button"
              variant="outline"
              onClick={cancelTransfer}
              className="min-h-11 w-full sm:w-auto"
            >
              Cancelar Pix
            </Button>
            <Link
              href="/seguranca"
              className={buttonVariants({
                className: "min-h-11 w-full sm:w-auto",
              })}
            >
              Acessar Central de Segurança
              <ArrowRight aria-hidden="true" />
            </Link>
          </div>
        </div>
      ) : null}

      {visibleStep === 2 &&
      transaction?.status === "AGUARDANDO_CONFIRMACAO" &&
      recipient ? (
        <div>
          <div className="flex items-start gap-3 rounded-2xl border border-primary/15 bg-surface/40 p-4">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <CircleHelp aria-hidden="true" className="size-5" />
            </span>
            <div>
              <h2 className="text-lg font-semibold tracking-tight">
                Confira e confirme a transferência
              </h2>
              <p className="mt-1 text-sm leading-6 text-muted-foreground">
                {transaction.origem === "SIMULADA"
                  ? "Esta etapa é demonstrativa. Nenhum Pix real será enviado."
                  : "O Pix só é enviado depois da sua confirmação."}
              </p>
            </div>
          </div>
          <div className="mt-5 rounded-2xl border border-border bg-white p-4 sm:p-5">
            <span className="inline-flex items-center gap-2 rounded-full bg-cta/40 px-3 py-1 text-xs font-semibold text-foreground">
              <Clock3 aria-hidden="true" className="size-3.5" />
              Aguardando a sua confirmação
            </span>
            <TransferDetails
              transaction={transaction}
              recipient={recipient}
              keyValue={keyValue}
              keyType={keyType}
              riskLabel={riskLabel}
            />
            <p className="mt-4 rounded-xl bg-surface/60 p-3 text-sm leading-5 text-foreground">
              {transaction.origem === "SIMULADA"
                ? "Esta é uma operação demonstrativa. Nenhum valor saiu da sua conta e nenhuma confirmação foi enviada à API."
                : "Nenhum valor saiu da sua conta. O Pix ainda não foi enviado."}
            </p>
          </div>
          <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
            <Button
              type="button"
              variant="outline"
              onClick={cancelTransfer}
              className="min-h-11 w-full sm:w-auto"
            >
              Cancelar Pix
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
      ) : null}

      {visibleStep === 3 && transaction ? (
        <div>
          {transaction.status === "CONCLUIDA" ? (
            <div className="flex size-14 items-center justify-center rounded-2xl bg-emerald-500/10 text-emerald-700">
              <CheckCircle2 aria-hidden="true" className="size-7" />
            </div>
          ) : (
            <div className="flex size-14 items-center justify-center rounded-2xl bg-surface text-muted-foreground">
              <XCircle aria-hidden="true" className="size-7" />
            </div>
          )}
          <span
            className={`mt-5 inline-flex rounded-full px-3 py-1 text-xs font-semibold ${
              transaction.status === "CONCLUIDA"
                ? "bg-primary/10 text-primary"
                : "bg-destructive/10 text-destructive"
            }`}
          >
            {transaction.status === "CONCLUIDA" ? "Concluída" : "Cancelada"}
          </span>
          <h2 className="mt-2 text-xl font-semibold tracking-tight">
            {transaction.origem === "SIMULADA"
              ? transaction.status === "CONCLUIDA"
                ? "Demonstração concluída"
                : "Demonstração cancelada"
              : transaction.status === "CONCLUIDA"
                ? "Pix enviado com sucesso"
                : "Pix cancelado"}
          </h2>
          <p className="mt-2 text-sm leading-6 text-muted-foreground">
            {transaction.origem === "SIMULADA"
              ? `O estado demonstrativo foi atualizado para ${
                  transaction.status === "CONCLUIDA" ? "CONCLUIDA" : "CANCELADA"
                }. Nenhuma operação foi enviada à API e nenhum saldo real foi movimentado.`
              : transaction.status === "CONCLUIDA"
                ? "Pix enviado com sucesso."
                : "A transferência foi cancelada. Nenhum saldo foi movimentado."}
          </p>
          {recipient ? (
            <dl className="mt-5 grid gap-4 rounded-2xl bg-surface/60 p-4 sm:grid-cols-3">
              <div>
                <dt className="text-xs font-medium text-muted-foreground">
                  {transaction.status === "CONCLUIDA"
                    ? transaction.origem === "SIMULADA"
                      ? "Valor demonstrado"
                      : "Valor transferido"
                    : "Valor da operação"}
                </dt>
                <dd className="mt-1 text-2xl font-semibold text-foreground">
                  {formatCurrency(transaction.valor)}
                </dd>
              </div>
              <div>
                <dt className="text-xs font-medium text-muted-foreground">
                  Destinatário
                </dt>
                <dd className="mt-1 text-sm font-semibold">
                  {recipient.nome}
                </dd>
              </div>
              <div>
                <dt className="text-xs font-medium text-muted-foreground">
                  Classificação de risco
                </dt>
                <dd className="mt-1 text-sm font-semibold">{riskLabel}</dd>
              </div>
            </dl>
          ) : null}
          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
            <Button
              type="button"
              onClick={resetFlow}
              className="min-h-11 w-full sm:w-auto"
            >
              Nova transferência
            </Button>
            <Link
              href="/extrato"
              className={buttonVariants({
                variant: "outline",
                className: "min-h-11 w-full sm:w-auto",
              })}
            >
              Ver extrato
            </Link>
          </div>
        </div>
      ) : null}
    </section>
  );
}
