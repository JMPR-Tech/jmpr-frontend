"use client";

import { useCallback, useMemo, useState } from "react";
import { ArrowDownLeft, ArrowUpRight, TrendingDown, TrendingUp } from "lucide-react";
import type { Movimentacao, NaturezaMovimentacao } from "@/types/movimentacao";
import { MoneyAmount } from "@/components/preferences/MoneyAmount";
import { useMovimentacoes } from "@/hooks/useMovimentacoes";
import {
  formatDateTime,
  getLastDaysDateRange,
  getNatureLabel,
  getTransactionLabel,
} from "@/features/statement/statementFormatting";
import { TransactionDetailsModal } from "@/features/statement/TransactionDetailsModal";

type NatureFilter = "TODAS" | NaturezaMovimentacao;
type PeriodFilter = "7" | "30" | "90" | "CUSTOM";

function matchesSelectedPeriod(
  transaction: Movimentacao,
  period: PeriodFilter,
  startDate: string,
  endDate: string,
) {
  const timestamp = new Date(transaction.dataHora).getTime();

  if (period === "CUSTOM") {
    const startTimestamp = startDate
      ? new Date(`${startDate}T00:00:00`).getTime()
      : Number.NEGATIVE_INFINITY;
    const endTimestamp = endDate
      ? new Date(`${endDate}T23:59:59.999`).getTime()
      : Number.POSITIVE_INFINITY;

    return timestamp >= startTimestamp && timestamp <= endTimestamp;
  }

  const firstDay = new Date();
  firstDay.setHours(0, 0, 0, 0);
  firstDay.setDate(firstDay.getDate() - (Number(period) - 1));

  // Até o fim de hoje (e não até agora): o backend grava a hora sem fuso, e
  // uma movimentação recente pode chegar com horário à frente do navegador.
  const endOfToday = new Date();
  endOfToday.setHours(23, 59, 59, 999);

  return (
    timestamp >= firstDay.getTime() && timestamp <= endOfToday.getTime()
  );
}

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

export function StatementView() {
  const [natureFilter, setNatureFilter] = useState<NatureFilter>("TODAS");
  const [periodFilter, setPeriodFilter] = useState<PeriodFilter>("30");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [selectedTransaction, setSelectedTransaction] =
    useState<Movimentacao | null>(null);

  const dateRange = useMemo(() => {
    if (periodFilter === "CUSTOM") {
      return {
        dataInicio: startDate || undefined,
        dataFim: endDate || undefined,
      };
    }

    return getLastDaysDateRange(Number(periodFilter));
  }, [endDate, periodFilter, startDate]);

  const invalidDateRange =
    periodFilter === "CUSTOM" &&
    startDate !== "" &&
    endDate !== "" &&
    startDate > endDate;
  const {
    accountId,
    error,
    movimentacoes: transactions,
    refresh,
    status,
  } = useMovimentacoes(
    dateRange.dataInicio,
    dateRange.dataFim,
    !invalidDateRange,
  );

  const filteredTransactions = useMemo(() => {
    if (invalidDateRange) {
      return [];
    }

    return transactions
      .filter(
        (transaction) =>
          natureFilter === "TODAS" ||
          transaction.natureza === natureFilter,
      )
      .filter((transaction) =>
        matchesSelectedPeriod(
          transaction,
          periodFilter,
          startDate,
          endDate,
        ),
      )
      .sort(
        (first, second) =>
          new Date(second.dataHora).getTime() -
          new Date(first.dataHora).getTime(),
      );
  }, [
    endDate,
    invalidDateRange,
    natureFilter,
    periodFilter,
    startDate,
    transactions,
  ]);

  const closeModal = useCallback(() => {
    setSelectedTransaction(null);
  }, []);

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

      <section
        aria-label="Resumo financeiro"
        className="grid gap-3 sm:grid-cols-2 sm:gap-4"
      >
        <article className="rounded-2xl border border-border bg-white p-5 shadow-sm sm:p-6">
          <div className="flex items-center gap-3">
            <span className="flex size-10 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-700">
              <TrendingUp aria-hidden="true" className="size-5" />
            </span>
            <p className="text-sm font-medium text-muted-foreground">
              Entradas
            </p>
          </div>
          <p className="mt-4 text-2xl font-semibold tracking-tight text-emerald-700 sm:text-3xl">
            {status === "ready" ? (
              <MoneyAmount
                value={sumByNature(filteredTransactions, "ENTRADA")}
              />
            ) : (
              "—"
            )}
          </p>
        </article>

        <article className="rounded-2xl border border-border bg-white p-5 shadow-sm sm:p-6">
          <div className="flex items-center gap-3">
            <span className="flex size-10 items-center justify-center rounded-xl bg-surface text-foreground">
              <TrendingDown aria-hidden="true" className="size-5" />
            </span>
            <p className="text-sm font-medium text-muted-foreground">Saídas</p>
          </div>
          <p className="mt-4 text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
            {status === "ready" ? (
              <MoneyAmount
                value={sumByNature(filteredTransactions, "SAIDA")}
              />
            ) : (
              "—"
            )}
          </p>
        </article>
      </section>

      <section
        aria-labelledby="transactions-title"
        className="overflow-hidden rounded-3xl border border-border bg-white shadow-sm"
      >
        <div className="border-b border-border p-5 sm:p-7">
          <h2
            id="transactions-title"
            className="text-lg font-semibold tracking-tight"
          >
            Movimentações
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Consulte suas entradas e saídas.
          </p>

          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="nature-filter"
                className="mb-1.5 block text-xs font-semibold text-muted-foreground"
              >
                Natureza
              </label>
              <select
                id="nature-filter"
                value={natureFilter}
                onChange={(event) =>
                  setNatureFilter(event.target.value as NatureFilter)
                }
                className="min-h-11 w-full rounded-xl border border-border bg-white px-3 text-sm text-foreground outline-none transition focus-visible:ring-2 focus-visible:ring-ring"
              >
                <option value="TODAS">Todas</option>
                <option value="ENTRADA">Entradas</option>
                <option value="SAIDA">Saídas</option>
              </select>
            </div>

            <div>
              <label
                htmlFor="period-filter"
                className="mb-1.5 block text-xs font-semibold text-muted-foreground"
              >
                Período
              </label>
              <select
                id="period-filter"
                value={periodFilter}
                onChange={(event) =>
                  setPeriodFilter(event.target.value as PeriodFilter)
                }
                className="min-h-11 w-full rounded-xl border border-border bg-white px-3 text-sm text-foreground outline-none transition focus-visible:ring-2 focus-visible:ring-ring"
              >
                <option value="7">Últimos 7 dias</option>
                <option value="30">Últimos 30 dias</option>
                <option value="90">Últimos 90 dias</option>
                <option value="CUSTOM">Personalizado</option>
              </select>
            </div>
          </div>

          {periodFilter === "CUSTOM" ? (
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="start-date"
                  className="mb-1.5 block text-xs font-semibold text-muted-foreground"
                >
                  Data inicial
                </label>
                <input
                  id="start-date"
                  type="date"
                  value={startDate}
                  max={endDate || undefined}
                  onChange={(event) => setStartDate(event.target.value)}
                  className="min-h-11 w-full rounded-xl border border-border bg-white px-3 text-sm text-foreground outline-none transition focus-visible:ring-2 focus-visible:ring-ring"
                />
              </div>
              <div>
                <label
                  htmlFor="end-date"
                  className="mb-1.5 block text-xs font-semibold text-muted-foreground"
                >
                  Data final
                </label>
                <input
                  id="end-date"
                  type="date"
                  value={endDate}
                  min={startDate || undefined}
                  onChange={(event) => setEndDate(event.target.value)}
                  className="min-h-11 w-full rounded-xl border border-border bg-white px-3 text-sm text-foreground outline-none transition focus-visible:ring-2 focus-visible:ring-ring"
                />
              </div>
              {invalidDateRange ? (
                <p className="text-sm text-destructive sm:col-span-2">
                  A data inicial deve ser anterior ou igual à data final.
                </p>
              ) : null}
            </div>
          ) : null}

          <p
            aria-live="polite"
            className="mt-4 text-xs text-muted-foreground"
          >
            {status === "ready"
              ? `${filteredTransactions.length} ${
                  filteredTransactions.length === 1
                    ? "movimentação encontrada"
                    : "movimentações encontradas"
                }`
              : " "}
          </p>
        </div>

        {status === "ready" && filteredTransactions.length > 0 ? (
          <ul className="divide-y divide-border px-4 sm:px-7">
            {filteredTransactions.map((transaction) => {
              const isIncoming = transaction.natureza === "ENTRADA";
              const Icon = isIncoming ? ArrowDownLeft : ArrowUpRight;

              return (
                <li key={transaction.id}>
                  <button
                    type="button"
                    aria-haspopup="dialog"
                    onClick={() => setSelectedTransaction(transaction)}
                    className="flex min-h-[84px] w-full items-center justify-between gap-3 py-4 text-left transition-colors hover:bg-surface/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring sm:gap-5"
                  >
                    <span className="flex min-w-0 items-center gap-3 sm:gap-4">
                      <span
                        className={`flex size-10 shrink-0 items-center justify-center rounded-xl ${
                          isIncoming
                            ? "bg-emerald-500/10 text-emerald-700"
                            : "bg-surface text-muted-foreground"
                        }`}
                      >
                        <Icon aria-hidden="true" className="size-5" />
                      </span>
                      <span className="min-w-0">
                        <span className="block truncate text-sm font-semibold text-foreground">
                          {getTransactionLabel(transaction)}
                        </span>
                        <span className="mt-1 block text-xs text-muted-foreground">
                          {getNatureLabel(transaction.natureza)} ·{" "}
                          {formatDateTime(transaction.dataHora)}
                        </span>
                      </span>
                    </span>
                    <span
                      className={`shrink-0 text-right text-sm font-semibold sm:text-base ${
                        isIncoming ? "text-emerald-700" : "text-foreground"
                      }`}
                    >
                      {isIncoming ? "+" : "-"}
                      <MoneyAmount value={Math.abs(transaction.valor)} />
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        ) : status === "ready" ? (
          <p className="px-5 py-10 text-center text-sm text-muted-foreground">
            Nenhuma movimentação encontrada para os filtros selecionados.
          </p>
        ) : (
          <p className="px-5 py-10 text-center text-sm text-muted-foreground">
            {status === "loading"
              ? "Carregando movimentações..."
              : "Movimentações indisponíveis."}
          </p>
        )}
      </section>

      {selectedTransaction && accountId ? (
        <TransactionDetailsModal
          transaction={selectedTransaction}
          contaId={accountId}
          onClose={closeModal}
        />
      ) : null}
    </>
  );
}
