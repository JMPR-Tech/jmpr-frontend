"use client";

import { accountMockData } from "@/mocks/accountMockData";
import type {
  Movimentacao,
  NaturezaMovimentacao,
} from "@/mocks/statementMockData";
import {
  formatCurrency,
  getNatureLabel,
  getTransactionLabel,
} from "@/features/statement/statementFormatting";
import { buildStatementCsv } from "@/features/statement/buildStatementCsv";

type StatementExportProps = {
  transactions: Movimentacao[];
  periodLabel: string;
  natureFilter: NaturezaMovimentacao | "TODAS";
  filenameDate: string;
  disabled?: boolean;
};

function formatDate(date: Date) {
  const day = String(date.getDate()).padStart(2, "0");
  const month = String(date.getMonth() + 1).padStart(2, "0");
  return `${day}/${month}/${date.getFullYear()}`;
}

function formatLocalDateInput(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function StatementExport({
  transactions,
  periodLabel,
  natureFilter,
  filenameDate,
  disabled = false,
}: StatementExportProps) {
  function downloadCsv() {
    const blob = new Blob([buildStatementCsv(transactions)], {
      type: "text/csv;charset=utf-8",
    });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");

    anchor.href = url;
    anchor.download = `extrato-${filenameDate}.csv`;
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  function printStatement() {
    window.print();
  }

  const natureLabel =
    natureFilter === "TODAS"
      ? "Todas as movimentações"
      : getNatureLabel(natureFilter);
  const issuedOn = formatDate(new Date());

  return (
    <>
      <div className="flex flex-wrap items-center justify-end gap-2 print:hidden">
        <span className="mr-1 text-sm text-muted-foreground">
          Baixar extrato
        </span>
        <button
          type="button"
          onClick={downloadCsv}
          disabled={disabled}
          className="min-h-10 rounded-lg border border-black/15 bg-white px-3 text-sm font-medium text-foreground transition-colors hover:bg-surface disabled:cursor-not-allowed disabled:opacity-50"
        >
          CSV
        </button>
        <button
          type="button"
          onClick={printStatement}
          disabled={disabled}
          title="Escolha 'Salvar como PDF' na janela de impressão."
          aria-label="Imprimir extrato; escolha Salvar como PDF"
          className="min-h-10 rounded-lg border border-black/15 bg-white px-3 text-sm font-medium text-foreground transition-colors hover:bg-surface disabled:cursor-not-allowed disabled:opacity-50"
        >
          PDF
        </button>
      </div>

      <section
        aria-label="Extrato para impressão"
        className="hidden print:block print:text-black"
      >
        <header className="mb-6 border-b border-black/20 pb-4">
          <h1 className="text-2xl font-semibold">Extrato</h1>
          <p className="mt-2 text-sm">
            Titular: {accountMockData.customer.nomeCompleto}
          </p>
          <p className="mt-1 text-sm">
            Período: {periodLabel} · {natureLabel}
          </p>
          <p className="mt-1 text-sm">Emitido em: {issuedOn}</p>
        </header>

        <table className="w-full border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-black/30">
              <th className="py-2 pr-3 font-semibold">Data</th>
              <th className="py-2 pr-3 font-semibold">Descrição</th>
              <th className="py-2 pr-3 font-semibold">Tipo</th>
              <th className="py-2 text-right font-semibold">Valor</th>
            </tr>
          </thead>
          <tbody>
            {transactions.map((transaction) => (
              <tr key={transaction.id} className="border-b border-black/10">
                <td className="py-2 pr-3">
                  {formatDate(new Date(transaction.dataHora))}
                </td>
                <td className="py-2 pr-3">
                  {getTransactionLabel(transaction)}
                </td>
                <td className="py-2 pr-3">
                  {getNatureLabel(transaction.natureza)}
                </td>
                <td className="py-2 text-right">
                  {formatCurrency(transaction.valor)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </>
  );
}

export function getStatementExportDate(
  period: "7" | "30" | "90" | "CUSTOM",
  endDate: string,
) {
  const exportDate =
    period === "CUSTOM" && endDate
      ? endDate
      : formatLocalDateInput(new Date());
  return exportDate;
}
