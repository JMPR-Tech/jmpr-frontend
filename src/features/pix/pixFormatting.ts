const currencyFormatter = new Intl.NumberFormat("pt-BR", {
  style: "currency",
  currency: "BRL",
});

const dateTimeFormatter = new Intl.DateTimeFormat("pt-BR", {
  dateStyle: "short",
  timeStyle: "short",
});

export function formatCurrency(value: number) {
  return currencyFormatter.format(value);
}

export function formatDateTime(value: string) {
  return dateTimeFormatter.format(new Date(value));
}

export function maskPixKey(value: string, type?: "CPF" | "E-MAIL" | "TELEFONE") {
  const [localPart, domain] = value.split("@");
  if (domain) {
    return `${localPart.slice(0, 1)}•••@${domain}`;
  }

  const digits = value.replace(/\D/g, "");
  if (type === "CPF" || (!type && digits.length === 11)) {
    return `•••.•••.•••-${digits.slice(-2)}`;
  }

  return `••••${digits.slice(-4)}`;
}
