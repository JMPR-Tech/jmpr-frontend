export type DashboardTransaction = {
  id: string;
  description: string;
  date: string;
  amount: number;
  type: "in" | "out";
};

export const dashboardMockData = {
  customer: {
    name: "Pâmela",
    initials: "P",
  },
  unreadNotifications: 2,
  account: {
    branch: "0001",
    maskedNumber: "•••• 123",
    availableBalance: 8450.7,
    awaitingVerification: 320,
  },
  cashFlow: {
    periodLabel: "Últimos 30 dias",
    inflows: 7420,
    outflows: 3126.42,
  },
  transactions: [
    {
      id: "txn-001",
      description: "Mercado do Bairro",
      date: "06 dez, 10:42",
      amount: 186.42,
      type: "out",
    },
    {
      id: "txn-002",
      description: "Transferência recebida",
      date: "05 dez, 16:18",
      amount: 850,
      type: "in",
    },
    {
      id: "txn-003",
      description: "Assinatura de streaming",
      date: "04 dez, 09:05",
      amount: 39.9,
      type: "out",
    },
    {
      id: "txn-004",
      description: "Pagamento recebido",
      date: "02 dez, 14:31",
      amount: 1260,
      type: "in",
    },
    {
      id: "txn-005",
      description: "Farmácia",
      date: "01 dez, 11:24",
      amount: 74.6,
      type: "out",
    },
  ] satisfies DashboardTransaction[],
};
