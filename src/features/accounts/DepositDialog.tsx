"use client";

import { useState, type FormEvent } from "react";
import { Landmark } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useCustomerAccount } from "@/components/accounts/CustomerAccountProvider";
import { SecurityDialog } from "@/features/security/SecurityDialog";
import { formatCurrency } from "@/features/pix/pixFormatting";
import { getApiErrorMessage } from "@/lib/api";
import { depositar } from "@/services/depositoService";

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

type DepositDialogProps = {
  onClose: () => void;
};

export function DepositDialog({ onClose }: DepositDialogProps) {
  const { account, accountStatus, refresh } = useCustomerAccount();
  const [amountValue, setAmountValue] = useState("");
  const [amountError, setAmountError] = useState("");
  const [submitError, setSubmitError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const accountReady = accountStatus === "ready" && Boolean(account?.id);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isSubmitting || !account?.id) {
      return;
    }

    const amount = parseAmount(amountValue);
    if (!Number.isFinite(amount) || amount <= 0) {
      setAmountError("Informe um valor de pelo menos R$ 0,01.");
      return;
    }

    setAmountError("");
    setSubmitError("");
    setIsSubmitting(true);
    try {
      const deposito = await depositar({ contaId: account.id, valor: amount });
      setSuccessMessage(
        `Depósito de ${formatCurrency(deposito.valor ?? amount)} realizado.`,
      );
      setAmountValue("");
      refresh();
    } catch (error: unknown) {
      setSubmitError(getApiErrorMessage(error));
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <SecurityDialog
      titleId="deposit-dialog-title"
      closeLabel="Fechar depósito"
      onClose={onClose}
    >
      <div className="flex items-start gap-3 pr-10">
        <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
          <Landmark aria-hidden="true" className="size-5" />
        </span>
        <div>
          <p className="text-xs font-medium text-muted-foreground">
            {account?.numeroConta
              ? `Conta •••• ${account.numeroConta.slice(-4)}`
              : "Sua conta"}
          </p>
          <h2
            id="deposit-dialog-title"
            className="mt-1 text-lg font-semibold tracking-tight"
          >
            Depositar na conta
          </h2>
        </div>
      </div>

      {successMessage ? (
        <div className="mt-6 space-y-5">
          <p
            role="status"
            className="rounded-xl border border-primary/20 bg-primary/5 px-3.5 py-3 text-sm leading-5 text-primary"
          >
            {successMessage} O saldo já foi atualizado.
          </p>
          <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
            <Button
              type="button"
              variant="outline"
              onClick={() => setSuccessMessage("")}
              className="min-h-11 w-full sm:w-auto"
            >
              Novo depósito
            </Button>
            <Button
              type="button"
              onClick={onClose}
              className="min-h-11 w-full sm:w-auto"
            >
              Concluir
            </Button>
          </div>
        </div>
      ) : (
        <form noValidate onSubmit={handleSubmit} className="mt-6 space-y-5">
          <div>
            <label
              htmlFor="deposit-amount"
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
                id="deposit-amount"
                type="text"
                inputMode="decimal"
                autoComplete="off"
                value={amountValue}
                onChange={(event) => {
                  setAmountValue(formatAmountInput(event.target.value));
                  setAmountError("");
                  setSubmitError("");
                }}
                placeholder="0,00"
                disabled={!accountReady || isSubmitting}
                aria-invalid={Boolean(amountError)}
                aria-describedby="deposit-amount-feedback"
                className="w-full min-w-0 flex-1 bg-transparent px-2 py-2.5 text-sm text-foreground outline-none"
              />
            </div>
            <p
              id="deposit-amount-feedback"
              className={`mt-2 min-h-5 text-xs ${
                amountError ? "text-destructive" : "text-muted-foreground"
              }`}
            >
              {amountError ||
                (accountReady
                  ? "O valor entra no saldo assim que o depósito é concluído."
                  : "Entre na sua conta para fazer um depósito.")}
            </p>
          </div>

          {submitError ? (
            <p
              role="alert"
              className="rounded-xl border border-destructive/20 bg-destructive/5 px-3.5 py-3 text-sm leading-5 text-destructive"
            >
              {submitError}
            </p>
          ) : null}

          <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              className="min-h-11 w-full sm:w-auto"
            >
              Cancelar
            </Button>
            <Button
              type="submit"
              disabled={!accountReady || isSubmitting}
              aria-busy={isSubmitting}
              className="min-h-11 w-full sm:w-auto"
            >
              {isSubmitting ? "Depositando..." : "Depositar"}
            </Button>
          </div>
        </form>
      )}
    </SecurityDialog>
  );
}
