"use client";

import { useMemo } from "react";
import Link from "next/link";
import {
  ArrowDownLeft,
  ArrowUpRight,
} from "lucide-react";
import { MoneyAmount } from "@/components/preferences/MoneyAmount";
import { useMovimentacoes } from "@/hooks/useMovimentacoes";
import {
  formatDateTime,
  getLastDaysDateRange,
  getNatureLabel,
  getTransactionLabel,
} from "@/features/statement/statementFormatting";
import type {
  Movimentacao,
  NaturezaMovimentacao,
} from "@/types/movimentacao";

function sumByNature(
  transactions: Movimentacao[],
  nature: NaturezaMovimentacao,
) {
  return transactions.reduce(
    (total, transaction) =>
      transaction.natureza === nature
        ? total + Math.abs(transaction.valor)
        : total,
    0,
  );
}

export function DashboardMovements() {
  const { dataInicio, dataFim } = getLastDaysDateRange(30);
  const {
    error,
    movimentacoes,
    refresh,
    status,
  } = useMovimentacoes(dataInicio, dataFim);

  const recentMovimentacoes = useMemo(
    () =>
      [...movimentacoes]
        .sort(
          (first, second) =>
            new Date(second.dataHora).getTime() -
            new Date(first.dataHora).getTime(),
        )
        .slice(0, 5),
    [movimentacoes],
  );
  const hasData = status === "ready";

  return (
    <>
      {status === "loading" ? (
        <p role="status" className="text-sm text-muted-foreground">
          Carregando movimentações...
        </p>
      ) : null}
      {status === "account-unidentified" ? (
        <p role="alert" className="text-sm text-destructive">
          Cliente não identificado nesta sessão. Não foi possível consultar a
          conta.
        </p>
      ) : null}
      {status === "account-unavailable" ? (
        <p role="alert" className="text-sm text-destructive">
          {error ?? "Conta não identificada ou indisponível."}
        </p>
      ) : null}
      {status === "error" ? (
        <div role="alert" className="flex flex-wrap items-center gap-3 text-sm text-destructive">
          <p>{error}</p>
          <button
            type="button"
            onClick={refresh}
            className="min-h-9 rounded-lg px-2 font-semibold underline underline-offset-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            Tentar novamente
          </button>
        </div>
      ) : null}

      <section aria-labelledby="cash-flow-title">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2
            id="cash-flow-title"
            className="text-lg font-semibold tracking-tight"
          >
            Resumo financeiro
          </h2>
          <p className="text-sm text-muted-foreground">Últimos 30 dias</p>
        </div>
        <div className="mt-3 grid gap-3 sm:grid-cols-2">
          <article className="rounded-2xl border border-border bg-background p-5 sm:p-6">
            <div className="flex items-center gap-3">
              <span className="flex size-10 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-700">
                <ArrowDownLeft aria-hidden="true" className="size-5" />
              </span>
              <p className="text-sm font-medium text-muted-foreground">
                Entradas
              </p>
            </div>
            <p className="mt-4 text-2xl font-semibold tracking-tight text-emerald-700">
              {hasData ? (
                <MoneyAmount value={sumByNature(movimentacoes, "ENTRADA")} />
              ) : (
                "—"
              )}
            </p>
          </article>
          <article className="rounded-2xl border border-border bg-background p-5 sm:p-6">
            <div className="flex items-center gap-3">
              <span className="flex size-10 items-center justify-center rounded-xl bg-rose-500/10 text-rose-700">
                <ArrowUpRight aria-hidden="true" className="size-5" />
              </span>
              <p className="text-sm font-medium text-muted-foreground">
                Saídas
              </p>
            </div>
            <p className="mt-4 text-2xl font-semibold tracking-tight text-rose-700">
              {hasData ? (
                <MoneyAmount value={sumByNature(movimentacoes, "SAIDA")} />
              ) : (
                "—"
              )}
            </p>
          </article>
        </div>
      </section>

      <section aria-labelledby="transactions-title">
        <div className="flex items-center justify-between gap-4">
          <div>
            <h2
              id="transactions-title"
              className="text-lg font-semibold tracking-tight"
            >
              Últimas movimentações
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              {hasData
                ? "Movimentações dos últimos 30 dias."
                : "Movimentações reais da sua conta."}
            </p>
          </div>
          <Link
            href="/extrato"
            className="shrink-0 text-sm font-semibold text-primary hover:underline"
          >
            Ver extrato
          </Link>
        </div>
        <div className="mt-3 divide-y divide-border rounded-2xl border border-border bg-background px-4 sm:px-6">
          {hasData && recentMovimentacoes.length > 0 ? (
            recentMovimentacoes.map((transaction) => {
              const incoming = transaction.natureza === "ENTRADA";

              return (
                <article
                  key={transaction.id}
                  className="flex items-center justify-between gap-4 py-4"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <span
                      className={`flex size-10 shrink-0 items-center justify-center rounded-xl ${
                        incoming
                          ? "bg-emerald-500/10 text-emerald-700"
                          : "bg-surface text-muted-foreground"
                      }`}
                    >
                      {incoming ? (
                        <ArrowDownLeft aria-hidden="true" className="size-5" />
                      ) : (
                        <ArrowUpRight aria-hidden="true" className="size-5" />
                      )}
                    </span>
                    <div className="min-w-0">
                      <h3 className="truncate text-sm font-semibold">
                        {getTransactionLabel(transaction)}
                      </h3>
                      <p className="mt-1 text-xs text-muted-foreground">
                        {formatDateTime(transaction.dataHora)} ·{" "}
                        {getNatureLabel(transaction.natureza)}
                      </p>
                    </div>
                  </div>
                  <p
                    className={`shrink-0 text-sm font-semibold ${
                      incoming ? "text-emerald-700" : "text-foreground"
                    }`}
                  >
                    {incoming ? "+" : "−"}
                    <MoneyAmount value={Math.abs(transaction.valor)} />
                  </p>
                </article>
              );
            })
          ) : hasData ? (
            <p className="py-8 text-center text-sm text-muted-foreground">
              Nenhuma movimentação nos últimos 30 dias.
            </p>
          ) : (
            <p className="py-8 text-center text-sm text-muted-foreground">
              {status === "loading"
                ? "Carregando movimentações..."
                : "Movimentações indisponíveis."}
            </p>
          )}
        </div>
      </section>
    </>
  );
}
