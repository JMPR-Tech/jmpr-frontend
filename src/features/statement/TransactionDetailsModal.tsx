"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowDownLeft, ArrowUpRight, X } from "lucide-react";
import { getApiErrorMessage } from "@/lib/api";
import type {
  Movimentacao,
  NaturezaMovimentacao,
} from "@/types/movimentacao";
import { buscarMovimentacaoPorId } from "@/services/movimentacaoService";
import { MoneyAmount } from "@/components/preferences/MoneyAmount";
import {
  formatDateTime,
  getNatureLabel,
  getTransactionLabel,
} from "@/features/statement/statementFormatting";

type TransactionDetailsModalProps = {
  transaction: Movimentacao;
  contaId: string;
  onClose: () => void;
};

function getNatureStyles(nature: NaturezaMovimentacao) {
  return nature === "ENTRADA"
    ? "bg-emerald-500/10 text-emerald-700"
    : "bg-surface text-foreground";
}

export function TransactionDetailsModal({
  transaction,
  contaId,
  onClose,
}: TransactionDetailsModalProps) {
  const dialogRef = useRef<HTMLElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const [detailState, setDetailState] = useState<{
    key: string;
    detail: Movimentacao | null;
    status: "ready" | "error";
    error: string | null;
  } | null>(null);
  const detailKey = `${contaId}:${transaction.id}`;

  useEffect(() => {
    let active = true;

    void buscarMovimentacaoPorId(transaction.id, contaId)
      .then((item) => {
        if (active) {
          setDetailState({
            key: detailKey,
            detail: item,
            status: "ready",
            error: null,
          });
        }
      })
      .catch((requestError: unknown) => {
        if (active) {
          setDetailState({
            key: detailKey,
            detail: null,
            status: "error",
            error: getApiErrorMessage(requestError),
          });
        }
      });

    return () => {
      active = false;
    };
  }, [contaId, detailKey, transaction.id]);

  useEffect(() => {
    const previousActiveElement =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;
    const previousOverflow = document.body.style.overflow;

    document.body.style.overflow = "hidden";
    closeButtonRef.current?.focus();

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        onClose();
        return;
      }

      if (event.key !== "Tab") {
        return;
      }

      const focusableElements =
        dialogRef.current?.querySelectorAll<HTMLElement>(
          'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
        );
      const firstElement = focusableElements?.[0];
      const lastElement = focusableElements?.[focusableElements.length - 1];

      if (event.shiftKey && document.activeElement === firstElement) {
        event.preventDefault();
        lastElement?.focus();
      } else if (!event.shiftKey && document.activeElement === lastElement) {
        event.preventDefault();
        firstElement?.focus();
      }
    }

    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", handleKeyDown);
      previousActiveElement?.focus();
    };
  }, [onClose]);

  const currentDetail =
    detailState?.key === detailKey ? detailState.detail : null;
  const status =
    detailState?.key === detailKey ? detailState.status : "loading";
  const error = detailState?.key === detailKey ? detailState.error : null;
  const Icon =
    (currentDetail ?? transaction).natureza === "ENTRADA"
      ? ArrowDownLeft
      : ArrowUpRight;

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
      <button
        type="button"
        aria-label="Fechar detalhes"
        onClick={onClose}
        className="absolute inset-0 bg-[#183c3b]/45 backdrop-blur-sm"
      />
      <section
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="transaction-dialog-title"
        className="relative z-10 max-h-[min(90vh,42rem)] w-full max-w-lg overflow-y-auto rounded-3xl border border-border bg-white p-5 shadow-2xl sm:p-7"
      >
        <div className="flex items-start justify-between gap-4">
          <div className="flex min-w-0 items-center gap-3">
            <span
              className={`flex size-12 shrink-0 items-center justify-center rounded-2xl ${getNatureStyles((currentDetail ?? transaction).natureza)}`}
            >
              <Icon aria-hidden="true" className="size-6" />
            </span>
            <div className="min-w-0">
              <p className="text-xs font-medium text-muted-foreground">
                Detalhes da movimentação
              </p>
              <h2
                id="transaction-dialog-title"
                className="mt-1 truncate text-lg font-semibold tracking-tight"
              >
                {currentDetail
                  ? getTransactionLabel(currentDetail)
                  : "Detalhes da movimentação"}
              </h2>
            </div>
          </div>
          <button
            ref={closeButtonRef}
            type="button"
            aria-label="Fechar detalhes"
            onClick={onClose}
            className="inline-flex size-10 shrink-0 items-center justify-center rounded-xl text-muted-foreground transition-colors hover:bg-surface hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <X aria-hidden="true" className="size-5" />
          </button>
        </div>

        {status === "loading" ? (
          <p role="status" className="mt-6 text-sm text-muted-foreground">
            Carregando detalhes...
          </p>
        ) : null}
        {status === "error" ? (
          <p role="alert" className="mt-6 text-sm text-destructive">
            {error}
          </p>
        ) : null}
        {status === "ready" && currentDetail ? (
          <>
            <div className="mt-6 rounded-2xl bg-surface/60 p-4 sm:p-5">
              <p className="text-xs font-medium text-muted-foreground">Valor</p>
              <p
                className={`mt-1 text-2xl font-semibold tracking-tight ${
                  currentDetail.natureza === "ENTRADA"
                    ? "text-emerald-700"
                    : "text-foreground"
                }`}
              >
                {currentDetail.natureza === "ENTRADA" ? "+" : "-"}
                <MoneyAmount value={Math.abs(currentDetail.valor)} />
              </p>
            </div>

            <dl className="mt-5 grid gap-4 sm:grid-cols-2">
              <div>
                <dt className="text-xs font-medium text-muted-foreground">
                  Natureza
                </dt>
                <dd className="mt-1 text-sm font-semibold">
                  {getNatureLabel(currentDetail.natureza)}
                </dd>
              </div>
              <div>
                <dt className="text-xs font-medium text-muted-foreground">
                  Tipo
                </dt>
                <dd className="mt-1 text-sm font-semibold">
                  {getTransactionLabel({
                    ...currentDetail,
                    descricao: undefined,
                  })}
                </dd>
              </div>
              <div>
                <dt className="text-xs font-medium text-muted-foreground">
                  Data e horário
                </dt>
                <dd className="mt-1 text-sm font-semibold">
                  {formatDateTime(currentDetail.dataHora)}
                </dd>
              </div>
              {currentDetail.descricao ? (
                <div className="sm:col-span-2">
                  <dt className="text-xs font-medium text-muted-foreground">
                    Descrição
                  </dt>
                  <dd className="mt-1 text-sm font-semibold">
                    {currentDetail.descricao}
                  </dd>
                </div>
              ) : null}
              {currentDetail.transacaoPixId ? (
                <div className="sm:col-span-2">
                  <dt className="text-xs font-medium text-muted-foreground">
                    Transação Pix vinculada
                  </dt>
                  <dd className="mt-1 break-all font-mono text-sm font-medium">
                    {currentDetail.transacaoPixId}
                  </dd>
                </div>
              ) : null}
              <div className="sm:col-span-2">
                <dt className="text-xs font-medium text-muted-foreground">
                  ID da movimentação
                </dt>
                <dd className="mt-1 break-all font-mono text-sm font-medium">
                  {currentDetail.id}
                </dd>
              </div>
            </dl>
          </>
        ) : null}

        <button
          type="button"
          onClick={onClose}
          className="mt-6 inline-flex min-h-11 w-full items-center justify-center rounded-xl bg-primary px-4 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
        >
          Fechar
        </button>
      </section>
    </div>
  );
}
