import type {
  Movimentacao,
  NaturezaMovimentacao,
  TipoMovimentacao,
} from "@/mocks/statementMockData";

const currencyFormatter = new Intl.NumberFormat("pt-BR", {
  style: "currency",
  currency: "BRL",
});

const dateTimeFormatter = new Intl.DateTimeFormat("pt-BR", {
  dateStyle: "short",
  timeStyle: "short",
});

const typeLabels: Record<TipoMovimentacao, string> = {
  DEPOSITO: "Depósito",
  PIX_ENVIADO: "Pix enviado",
  PIX_RECEBIDO: "Pix recebido",
};

export function formatCurrency(value: number) {
  return currencyFormatter.format(value);
}

export function formatDateTime(value: string) {
  return dateTimeFormatter.format(new Date(value));
}

export function getTransactionLabel(transaction: Movimentacao) {
  return transaction.descricao || typeLabels[transaction.tipo];
}

export function getNatureLabel(nature: NaturezaMovimentacao) {
  return nature === "ENTRADA" ? "Entrada" : "Saída";
}
