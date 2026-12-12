import type {
  Movimentacao,
  NaturezaMovimentacao,
  TipoMovimentacao,
} from "@/types/movimentacao";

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

export function getTransactionLabel(
  transaction: Pick<Movimentacao, "descricao" | "tipo">,
) {
  return transaction.descricao || typeLabels[transaction.tipo];
}

export function getNatureLabel(nature: NaturezaMovimentacao) {
  return nature === "ENTRADA" ? "Entrada" : "Saída";
}

export function getLocalDateString(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function getLastDaysDateRange(days: number) {
  const end = new Date();
  const start = new Date(end);
  start.setHours(0, 0, 0, 0);
  start.setDate(start.getDate() - (days - 1));

  return {
    dataInicio: getLocalDateString(start),
    dataFim: getLocalDateString(end),
  };
}
