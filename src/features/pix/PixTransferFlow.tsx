"use client";

import { useMemo, useRef, useState, useSyncExternalStore } from "react";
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
  WalletCards,
  XCircle,
} from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import { useCustomerAccount } from "@/components/accounts/CustomerAccountProvider";
import { PixProgress } from "@/features/pix/PixProgress";
import {
  formatCurrency,
  formatDateTime,
} from "@/features/pix/pixFormatting";
import {
  getCurrentPixOperationsSnapshot,
  parsePixOperations,
  saveCurrentPixOperation,
  subscribeCurrentPixOperations,
  updateTrackedPixOperation,
} from "@/lib/currentPixOperations";
import { ApiError, getApiErrorMessage } from "@/lib/api";
import {
  CPF_RULE_MESSAGE,
  PHONE_RULE_MESSAGE,
  digitsOnly,
  formatCpf,
  formatPhone,
  isValidCpf,
  isValidPhone,
  phoneDigits,
} from "@/lib/validacoes";
import {
  cancelarPix,
  confirmarPix,
  criarPix,
} from "@/services/pixService";
import type {
  PixRequestDTO,
  PixResponseDTO,
  StatusPix,
  TipoChavePix,
} from "@/types/pix";

type PixKeyField = "CPF" | "E-MAIL" | "TELEFONE";

const apiKeyType: Record<PixKeyField, TipoChavePix> = {
  CPF: "CPF",
  "E-MAIL": "EMAIL",
  TELEFONE: "CELULAR",
};

const validStatuses: StatusPix[] = [
  "AGUARDANDO_VERIFICACAO",
  "AGUARDANDO_CONFIRMACAO",
  "CONCLUIDA",
  "CANCELADA",
];
const uuidPattern =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const amountInputFormatter = new Intl.NumberFormat("pt-BR", {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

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

function assertPixResponse(
  response: PixResponseDTO,
  accountId: string,
): asserts response is PixResponseDTO & { id: string; status: StatusPix } {
  if (
    typeof response.id !== "string" ||
    !uuidPattern.test(response.id) ||
    !validStatuses.some((status) => status === response.status)
  ) {
    throw new ApiError("A API retornou dados incompletos para este Pix.");
  }

  if (
    response.contaOrigemId &&
    response.contaOrigemId.toLowerCase() !== accountId.toLowerCase()
  ) {
    throw new ApiError("A API retornou um Pix de outra conta de origem.");
  }
}

function getStatusLabel(status: StatusPix | undefined) {
  switch (status) {
    case "AGUARDANDO_VERIFICACAO":
      return "Aguardando verificação";
    case "AGUARDANDO_CONFIRMACAO":
      return "Aguardando confirmação";
    case "CONCLUIDA":
      return "Concluída";
    case "CANCELADA":
      return "Cancelada";
    default:
      return "—";
  }
}

// O status do Pix só avança (verificação → confirmação → concluído ou
// cancelado), então vale o mais avançado entre a tela e o guardado na aba.
const statusOrder: Record<StatusPix, number> = {
  AGUARDANDO_VERIFICACAO: 0,
  AGUARDANDO_CONFIRMACAO: 1,
  CONCLUIDA: 2,
  CANCELADA: 2,
};

function isFinalStatus(status: StatusPix | undefined) {
  return status === "CONCLUIDA" || status === "CANCELADA";
}

// A Central de Segurança verifica, confirma ou cancela o Pix e guarda a
// resposta da API na aba; aqui a tela de Pix passa a usar esse status.
function withLatestStatus(
  transaction: PixResponseDTO | null,
  storedOperations: string | null,
) {
  if (!transaction?.id || !transaction.status) {
    return transaction;
  }

  let stored: PixResponseDTO | undefined;
  try {
    stored = parsePixOperations(storedOperations).find(
      (operation) => operation.pix.id === transaction.id,
    )?.pix;
  } catch {
    return transaction;
  }

  return stored?.status &&
    statusOrder[stored.status] > statusOrder[transaction.status]
    ? { ...transaction, ...stored }
    : transaction;
}

function getRiskLabel(transaction: PixResponseDTO) {
  if (transaction.classificacaoRisco === "ALTO") {
    return "Alto";
  }
  if (transaction.classificacaoRisco === "BAIXO") {
    return "Baixo";
  }
  return "—";
}

function formatOptionalDate(value: string | null | undefined) {
  if (!value) {
    return "—";
  }

  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? "Data indisponível"
    : formatDateTime(value);
}

function TransferDetails({ transaction }: { transaction: PixResponseDTO }) {
  return (
    <dl className="mt-5 divide-y divide-border">
      <div className="flex flex-wrap justify-between gap-2 py-4">
        <dt className="text-sm text-muted-foreground">Destinatário</dt>
        <dd className="text-right text-sm font-semibold">
          {transaction.nomeDestinatario || "—"}
        </dd>
      </div>
      <div className="flex flex-wrap justify-between gap-2 py-4">
        <dt className="text-sm text-muted-foreground">Chave Pix</dt>
        <dd className="text-right text-sm font-semibold">
          {transaction.chavePixMascarada || "—"}
        </dd>
      </div>
      <div className="flex justify-between gap-2 py-4">
        <dt className="text-sm text-muted-foreground">Valor</dt>
        <dd className="text-sm font-semibold">
          {typeof transaction.valor === "number"
            ? formatCurrency(transaction.valor)
            : "—"}
        </dd>
      </div>
      <div className="flex flex-wrap justify-between gap-2 py-4">
        <dt className="text-sm text-muted-foreground">Descrição</dt>
        <dd className="max-w-[70%] text-right text-sm font-semibold">
          {transaction.descricao || "Sem descrição"}
        </dd>
      </div>
      <div className="flex justify-between gap-2 py-4">
        <dt className="text-sm text-muted-foreground">
          Classificação de risco
        </dt>
        <dd className="text-sm font-semibold">{getRiskLabel(transaction)}</dd>
      </div>
      <div className="flex justify-between gap-2 py-4">
        <dt className="text-sm text-muted-foreground">Data e horário</dt>
        <dd className="text-right text-sm font-semibold">
          {formatOptionalDate(transaction.dataHoraSolicitacao)}
        </dd>
      </div>
    </dl>
  );
}

function ProtectionHoursNotice({
  transaction,
}: {
  transaction: PixResponseDTO;
}) {
  if (!transaction.avisoHorarioProtecao) {
    return null;
  }

  return (
    <p
      role="status"
      className="mt-4 rounded-xl border border-[#d9d08a] bg-[#e8de88]/20 p-3 text-sm leading-5 text-foreground"
    >
      A API sinalizou que esta solicitação ocorreu fora do horário de proteção.
      Este aviso não bloqueia a transferência.
    </p>
  );
}

export function PixTransferFlow() {
  const { account, accountError, accountStatus } = useCustomerAccount();
  const [currentStep, setCurrentStep] = useState(0);
  const [keyType, setKeyType] = useState<PixKeyField>("CPF");
  const [keyValue, setKeyValue] = useState("");
  const [amountValue, setAmountValue] = useState("");
  const [description, setDescription] = useState("");
  const [localTransaction, setTransaction] = useState<PixResponseDTO | null>(
    null,
  );
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isWorking, setIsWorking] = useState(false);
  const [showValidationErrors, setShowValidationErrors] = useState(false);
  const [formError, setFormError] = useState("");
  const [operationError, setOperationError] = useState("");
  const operationInProgress = useRef(false);
  const storedOperations = useSyncExternalStore(
    subscribeCurrentPixOperations,
    getCurrentPixOperationsSnapshot,
    () => null,
  );
  const transaction = useMemo(
    () => withLatestStatus(localTransaction, storedOperations),
    [localTransaction, storedOperations],
  );
  // Pix concluído ou cancelado fora desta tela (na Central de Segurança):
  // mostra o resultado, com o botão para uma nova transferência.
  const step =
    currentStep !== 0 && isFinalStatus(transaction?.status) ? 3 : currentStep;
  const accountId = account?.id;
  const amount = parseAmount(amountValue);
  const keyIsCpf = keyType === "CPF";
  const keyIsPhone = keyType === "TELEFONE";
  const keyFormatError = !keyValue.trim()
    ? ""
    : keyIsCpf && !isValidCpf(keyValue)
      ? CPF_RULE_MESSAGE
      : keyIsPhone && !isValidPhone(keyValue)
        ? PHONE_RULE_MESSAGE
        : "";
  const keyError = showValidationErrors
    ? !keyValue.trim()
      ? "Informe uma chave Pix."
      : keyFormatError
    : "";
  const amountError =
    showValidationErrors && amount < 0.01
      ? "Informe um valor de pelo menos R$ 0,01."
      : "";

  async function startAnalysis(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setShowValidationErrors(true);
    setFormError("");
    setOperationError("");

    if (operationInProgress.current || isAnalyzing) {
      return;
    }

    if (accountStatus !== "ready" || !accountId) {
      setFormError(
        accountStatus === "missing-id"
          ? "Não foi possível identificar sua conta. Cadastre-se nesta sessão e tente novamente."
          : accountError ??
              "Os dados da conta ainda não estão disponíveis. Tente novamente.",
      );
      return;
    }

    if (!keyValue.trim() || keyFormatError || amount < 0.01) {
      return;
    }

    const request: PixRequestDTO = {
      contaOrigemId: accountId,
      tipoChavePix: apiKeyType[keyType],
      chavePix: keyIsCpf
        ? digitsOnly(keyValue)
        : keyIsPhone
          ? phoneDigits(keyValue)
          : keyValue.trim(),
      valor: amount,
      ...(description.trim() ? { descricao: description.trim() } : {}),
    };

    operationInProgress.current = true;
    setIsAnalyzing(true);
    setCurrentStep(1);

    try {
      const createdPix = await criarPix(request);
      assertPixResponse(createdPix, accountId);
      setTransaction(createdPix);

      if (createdPix.status === "AGUARDANDO_VERIFICACAO") {
        try {
          saveCurrentPixOperation(createdPix, accountId);
        } catch {
          setOperationError(
            "O Pix foi criado, mas não foi possível guardar os dados nesta aba. Ele pode não aparecer na Central de Segurança.",
          );
        }
      }
    } catch (error: unknown) {
      setFormError(getApiErrorMessage(error));
      setCurrentStep(0);
    } finally {
      operationInProgress.current = false;
      setIsAnalyzing(false);
    }
  }

  async function confirmTransfer() {
    if (
      !transaction?.id ||
      transaction.status !== "AGUARDANDO_CONFIRMACAO" ||
      !accountId ||
      operationInProgress.current
    ) {
      return;
    }

    operationInProgress.current = true;
    setIsWorking(true);
    setOperationError("");
    try {
      const updatedPix = await confirmarPix(transaction.id);
      assertPixResponse(updatedPix, accountId);
      setTransaction(updatedPix);
      if (
        updatedPix.status === "CONCLUIDA" ||
        updatedPix.status === "CANCELADA"
      ) {
        setCurrentStep(3);
        try {
          updateTrackedPixOperation(updatedPix, accountId);
        } catch {
          setOperationError(
            "A API atualizou o Pix, mas não foi possível atualizar os dados guardados nesta aba.",
          );
        }
      } else if (updatedPix.status === "AGUARDANDO_VERIFICACAO") {
        setCurrentStep(1);
        try {
          saveCurrentPixOperation(updatedPix, accountId);
        } catch {
          setOperationError(
            "A API atualizou o Pix, mas não foi possível guardar os dados nesta aba para a verificação.",
          );
        }
      } else {
        setOperationError(
          `A API ainda informa o status "${getStatusLabel(updatedPix.status)}". A transferência não foi apresentada como concluída.`,
        );
      }
    } catch (error: unknown) {
      setOperationError(getApiErrorMessage(error));
    } finally {
      operationInProgress.current = false;
      setIsWorking(false);
    }
  }

  async function cancelTransfer() {
    if (
      !transaction?.id ||
      !accountId ||
      ![
        "AGUARDANDO_VERIFICACAO",
        "AGUARDANDO_CONFIRMACAO",
      ].includes(transaction.status ?? "") ||
      operationInProgress.current
    ) {
      return;
    }

    operationInProgress.current = true;
    setIsWorking(true);
    setOperationError("");
    try {
      const updatedPix = await cancelarPix(transaction.id);
      assertPixResponse(updatedPix, accountId);
      setTransaction(updatedPix);
      if (
        updatedPix.status === "CANCELADA" ||
        updatedPix.status === "CONCLUIDA"
      ) {
        setCurrentStep(3);
        try {
          updateTrackedPixOperation(updatedPix, accountId);
        } catch {
          setOperationError(
            "A API atualizou o Pix, mas não foi possível atualizar os dados guardados nesta aba.",
          );
        }
      } else {
        setCurrentStep(
          updatedPix.status === "AGUARDANDO_VERIFICACAO" ? 1 : 2,
        );
        setOperationError(
          `A API não confirmou o cancelamento. Status atual: ${getStatusLabel(updatedPix.status)}.`,
        );
      }
    } catch (error: unknown) {
      setOperationError(getApiErrorMessage(error));
    } finally {
      operationInProgress.current = false;
      setIsWorking(false);
    }
  }

  function resetFlow() {
    setCurrentStep(0);
    setKeyType("CPF");
    setKeyValue("");
    setAmountValue("");
    setDescription("");
    setTransaction(null);
    setShowValidationErrors(false);
    setFormError("");
    setOperationError("");
  }

  const accountLabel =
    accountStatus === "loading"
      ? "Carregando conta..."
      : accountStatus === "ready" && account
        ? account.numeroConta ? `Conta ${account.numeroConta}` : "Sua conta"
        : accountStatus === "missing-id"
          ? "Cliente não identificado nesta sessão."
          : accountError ?? "Dados da conta indisponíveis.";

  return (
    <section
      aria-label="Fluxo de transferência Pix"
      className="min-w-0 rounded-3xl border border-border bg-white p-5 shadow-sm sm:p-8"
    >
      <PixProgress currentStep={step} />

      {step === 0 ? (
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
                A análise e o status são informados pela API.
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
                  onChange={(event) => {
                    setKeyType(event.target.value as PixKeyField);
                    setKeyValue("");
                  }}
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
                  onChange={(event) =>
                    setKeyValue(
                      keyIsCpf
                        ? formatCpf(event.target.value)
                        : keyIsPhone
                          ? formatPhone(event.target.value)
                          : event.target.value,
                    )
                  }
                  inputMode={keyIsCpf ? "numeric" : keyIsPhone ? "tel" : undefined}
                  maxLength={keyIsCpf ? 14 : undefined}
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
                    keyError ? "text-destructive" : "text-muted-foreground"
                  }`}
                >
                  {keyError || "Informe a chave Pix do destinatário."}
                </p>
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
                {amountError || "Informe um valor de pelo menos R$ 0,01."}
              </p>
            </div>

            <div className="min-w-0">
              <label
                htmlFor="pix-description"
                className="mb-1.5 block text-xs font-semibold text-muted-foreground"
              >
                Descrição{" "}
                <span className="font-normal text-muted-foreground">
                  (opcional)
                </span>
              </label>
              <input
                id="pix-description"
                type="text"
                maxLength={255}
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
                {accountLabel}
              </span>
            </p>
          </div>

          <div className="mt-4 flex items-start gap-3 rounded-2xl bg-primary/5 p-4">
            <ShieldCheck
              aria-hidden="true"
              className="mt-0.5 size-5 shrink-0 text-primary"
            />
            <p className="text-sm leading-5 text-foreground">
              O Pix é analisado pela API antes de avançar. A transferência só é
              concluída após confirmação final do backend.
            </p>
          </div>

          {formError ? (
            <p role="alert" className="mt-4 text-sm text-destructive">
              {formError}
            </p>
          ) : null}

          <div className="mt-6 flex justify-end">
            <Button
              type="submit"
              disabled={isAnalyzing}
              className="min-h-11 w-full sm:w-auto"
            >
              {isAnalyzing ? (
                <>
                  <LoaderCircle aria-hidden="true" className="animate-spin" />
                  Enviando para análise...
                </>
              ) : (
                <>
                  Continuar
                  <ArrowRight aria-hidden="true" />
                </>
              )}
            </Button>
          </div>
        </form>
      ) : null}

      {step === 1 && isAnalyzing ? (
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
            Estamos aguardando a resposta da API.
          </p>
        </div>
      ) : null}

      {step === 1 &&
      !isAnalyzing &&
      transaction?.status === "AGUARDANDO_CONFIRMACAO" ? (
        <div>
          <div className="rounded-2xl border border-primary/15 bg-surface/40 p-5">
            <span className="flex size-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <ShieldCheck aria-hidden="true" className="size-5" />
            </span>
            <h2 className="mt-4 text-lg font-semibold tracking-tight">
              Resultado da análise de risco
            </h2>
            <span className="mt-3 inline-flex rounded-full bg-primary/10 px-3 py-1 text-sm font-semibold text-primary">
              Risco {getRiskLabel(transaction).toLowerCase()}
            </span>
            <TransferDetails transaction={transaction} />
          </div>
          <ProtectionHoursNotice transaction={transaction} />
          {operationError ? (
            <p role="alert" className="mt-4 text-sm text-destructive">
              {operationError}
            </p>
          ) : null}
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

      {step === 1 &&
      !isAnalyzing &&
      transaction?.status === "AGUARDANDO_VERIFICACAO" ? (
        <div>
          <div className="flex items-start gap-3 rounded-2xl border border-[#d9d08a] bg-[#e8de88]/20 p-4 text-foreground">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-[#e8de88]/40 text-[#716715]">
              <Clock3 aria-hidden="true" className="size-5" />
            </span>
            <div>
              <h2 className="text-lg font-semibold">Aguardando verificação</h2>
              <p className="mt-1 text-sm leading-6">
                A API marcou este Pix para verificação. Nenhuma confirmação
                final foi feita. Acesse a Central de Segurança para continuar.
              </p>
            </div>
          </div>
          <TransferDetails transaction={transaction} />
          <ProtectionHoursNotice transaction={transaction} />
          {operationError ? (
            <p role="alert" className="mt-4 text-sm text-destructive">
              {operationError}
            </p>
          ) : null}
          <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
            <Button
              type="button"
              variant="outline"
              onClick={cancelTransfer}
              disabled={isWorking}
              className="min-h-11 w-full sm:w-auto"
            >
              {isWorking ? "Processando..." : "Cancelar Pix"}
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

      {step === 1 &&
      !isAnalyzing &&
      transaction &&
      transaction.status !== "AGUARDANDO_CONFIRMACAO" &&
      transaction.status !== "AGUARDANDO_VERIFICACAO" ? (
        <div role="alert" className="rounded-2xl border border-border p-5">
          <h2 className="text-lg font-semibold">Status retornado pela API</h2>
          <p className="mt-2 text-sm text-muted-foreground">
            {getStatusLabel(transaction.status)}. A resposta não seguiu um dos
            estados esperados para criação; nenhuma confirmação foi simulada.
          </p>
          <TransferDetails transaction={transaction} />
          <ProtectionHoursNotice transaction={transaction} />
        </div>
      ) : null}

      {step === 2 &&
      transaction?.status === "AGUARDANDO_CONFIRMACAO" ? (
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
                A API está aguardando sua confirmação final.
              </p>
            </div>
          </div>
          <div className="mt-5 rounded-2xl border border-border bg-white p-4 sm:p-5">
            <span className="inline-flex items-center gap-2 rounded-full bg-cta/40 px-3 py-1 text-xs font-semibold text-foreground">
              <Clock3 aria-hidden="true" className="size-3.5" />
              Aguardando a sua confirmação
            </span>
            <TransferDetails transaction={transaction} />
            <p className="mt-4 rounded-xl bg-surface/60 p-3 text-sm leading-5 text-foreground">
              A transferência ainda não foi concluída.
            </p>
          </div>
          <ProtectionHoursNotice transaction={transaction} />
          {operationError ? (
            <p role="alert" className="mt-4 text-sm text-destructive">
              {operationError}
            </p>
          ) : null}
          <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
            <Button
              type="button"
              variant="outline"
              onClick={cancelTransfer}
              disabled={isWorking}
              className="min-h-11 w-full sm:w-auto"
            >
              {isWorking ? "Processando..." : "Cancelar Pix"}
            </Button>
            <Button
              type="button"
              onClick={confirmTransfer}
              disabled={isWorking}
              className="min-h-11 w-full sm:w-auto"
            >
              {isWorking ? (
                <LoaderCircle aria-hidden="true" className="animate-spin" />
              ) : (
                <Check aria-hidden="true" />
              )}
              {isWorking ? "Confirmando..." : "Confirmar transferência"}
            </Button>
          </div>
        </div>
      ) : null}

      {step === 3 && transaction ? (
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
            {getStatusLabel(transaction.status)}
          </span>
          <h2 className="mt-2 text-xl font-semibold tracking-tight">
            {transaction.status === "CONCLUIDA"
              ? "Pix enviado com sucesso"
              : "Pix cancelado"}
          </h2>
          <p className="mt-2 text-sm leading-6 text-muted-foreground">
            {transaction.status === "CONCLUIDA"
              ? "A API confirmou a conclusão da transferência."
              : "A API confirmou o cancelamento da transferência."}
          </p>
          {operationError ? (
            <p role="alert" className="mt-3 text-sm text-muted-foreground">
              {operationError}
            </p>
          ) : null}
          <ProtectionHoursNotice transaction={transaction} />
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
