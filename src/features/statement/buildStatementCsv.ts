import type { Movimentacao } from "@/mocks/statementMockData";
import {
  getNatureLabel,
  getTransactionLabel,
} from "@/features/statement/statementFormatting";

type CsvTransaction = Movimentacao & {
  saldo?: number | null;
};

const numberFormatter = new Intl.NumberFormat("pt-BR", {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

function formatCsvDate(value: string) {
  const date = new Date(value);
  const day = String(date.getDate()).padStart(2, "0");
  const month = String(date.getMonth() + 1).padStart(2, "0");
  return `${day}/${month}/${date.getFullYear()}`;
}

function escapeCsvText(value: string) {
  const safeValue = /^[=+\-@]/.test(value) ? `'${value}` : value;
  return `"${safeValue.replaceAll('"', '""')}"`;
}

function quoteCsvValue(value: string) {
  return `"${value.replaceAll('"', '""')}"`;
}

export function buildStatementCsv(transactions: readonly CsvTransaction[]) {
  const includeBalance = transactions.some(
    (transaction) => transaction.saldo !== undefined,
  );
  const headers = ["data", "descrição", "tipo", "valor"];

  if (includeBalance) {
    headers.push("saldo");
  }

  const rows = transactions.map((transaction) => {
    const values = [
      escapeCsvText(formatCsvDate(transaction.dataHora)),
      escapeCsvText(getTransactionLabel(transaction)),
      escapeCsvText(getNatureLabel(transaction.natureza)),
      quoteCsvValue(numberFormatter.format(transaction.valor)),
    ];

    if (includeBalance) {
      values.push(
        transaction.saldo == null
          ? '""'
          : quoteCsvValue(numberFormatter.format(transaction.saldo)),
      );
    }

    return values.join(";");
  });

  return `\uFEFF${[headers.map(quoteCsvValue).join(";"), ...rows].join("\r\n")}`;
}
