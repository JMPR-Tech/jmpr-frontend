type CustomerSummary = {
  nomeCompleto: string;
};

type AccountMockData = {
  customer: CustomerSummary;
  account: {
    id: string;
    numeroConta: string;
    tipo: "Conta digital";
    status: "Ativa";
    saldo: number;
    cliente: CustomerSummary;
    dataCriacao: string;
  };
  demonstration: {
    agency: string;
    institution: string;
  };
};

const customer = {
  nomeCompleto: "Pâmela Norberto",
} satisfies CustomerSummary;

export const accountMockData = {
  customer,
  account: {
    id: "8f7e6d5c-4b3a-4210-9fed-cba987654321",
    numeroConta: "0481234-7",
    tipo: "Conta digital",
    status: "Ativa",
    saldo: 2850,
    cliente: customer,
    dataCriacao: "2024-06-15T10:00:00",
  },
  demonstration: {
    agency: "0001",
    institution: "Jumper Guard (simulada)",
  },
} satisfies AccountMockData;
