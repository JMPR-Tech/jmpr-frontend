import { accountMockData } from "@/mocks/accountMockData";
import type { Movimentacao } from "@/mocks/statementMockData";
import {
  formatCurrency,
  formatDateTime,
  getNatureLabel,
  getTransactionLabel,
} from "@/features/statement/statementFormatting";

export const suggestedAssistantQuestions = [
  "Qual é o meu saldo?",
  "Quanto gastei nos últimos 30 dias?",
  "Tenho algum alerta de segurança?",
  "O que é Pix com Pausa?",
];

const fallbackResponse =
  "Não tenho uma resposta demonstrativa para essa pergunta no momento. Posso ajudar com informações sobre sua conta, movimentações, segurança e Pix com Pausa.";

function normalizeQuestion(question: string) {
  return question
    .toLocaleLowerCase("pt-BR")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[?!.,;:]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

function matchesQuestion(question: string, variants: string[]) {
  return variants.some((variant) => question === variant);
}

function sumTransactions(transactions: Movimentacao[]) {
  return transactions.reduce((total, transaction) => total + transaction.valor, 0);
}

function getThirtyDayOutflows(transactions: Movimentacao[]) {
  const endDate = new Date();
  const startDate = new Date(endDate);
  startDate.setHours(0, 0, 0, 0);
  startDate.setDate(startDate.getDate() - 29);

  return transactions.filter((transaction) => {
    const timestamp = new Date(transaction.dataHora).getTime();
    return (
      transaction.natureza === "SAIDA" &&
      timestamp >= startDate.getTime() &&
      timestamp <= endDate.getTime()
    );
  });
}

function getMonthInflows(transactions: Movimentacao[]) {
  const now = new Date();
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1).getTime();

  return transactions.filter((transaction) => {
    const timestamp = new Date(transaction.dataHora).getTime();
    return (
      transaction.natureza === "ENTRADA" &&
      timestamp >= monthStart &&
      timestamp <= now.getTime()
    );
  });
}

function getBalanceResponse() {
  return `Seu saldo demonstrativo atual é ${formatCurrency(accountMockData.account.saldo)}.`;
}

function getAccountResponse() {
  return [
    `Sua conta demonstrativa é ${accountMockData.account.tipo} na ${accountMockData.demonstration.institution}.`,
    `Titular ${accountMockData.customer.nomeCompleto}.`,
    `Agência ${accountMockData.demonstration.agency} · Conta ${accountMockData.account.numeroConta} · Status ${accountMockData.account.status}.`,
  ].join("\n");
}

function getOutflowsResponse(transactions: Movimentacao[]) {
  const outflows = getThirtyDayOutflows(transactions);
  const total = sumTransactions(outflows);
  const movementLabel =
    outflows.length === 1 ? "movimentação" : "movimentações";

  return `Nos últimos 30 dias, suas saídas efetivadas somaram ${formatCurrency(total)} em ${outflows.length} ${movementLabel}. O cálculo usa os registros disponíveis no extrato; transferências pendentes não entram nesse total.`;
}

function getMonthInflowsResponse(transactions: Movimentacao[]) {
  const inflows = getMonthInflows(transactions);
  const total = sumTransactions(inflows);
  const movementLabel =
    inflows.length === 1 ? "movimentação" : "movimentações";

  return `Neste mês, as entradas efetivadas disponíveis no extrato somam ${formatCurrency(total)} em ${inflows.length} ${movementLabel}.`;
}

function getRecentTransactionsResponse(transactions: Movimentacao[]) {
  const recentTransactions = [...transactions]
    .sort(
      (first, second) =>
        new Date(second.dataHora).getTime() -
        new Date(first.dataHora).getTime(),
    )
    .slice(0, 3);

  if (recentTransactions.length === 0) {
    return "Não há movimentações efetivadas disponíveis no extrato demonstrativo.";
  }

  const lines = recentTransactions.map(
    (transaction) =>
      `• ${formatDateTime(transaction.dataHora)} — ${getTransactionLabel(transaction)} · ${getNatureLabel(transaction.natureza)} · ${formatCurrency(transaction.valor)}`,
  );

  return `Estas são algumas das movimentações efetivadas mais recentes do seu extrato:\n${lines.join("\n")}`;
}

function getSecurityAlertResponse() {
  return "Esta demonstração não consulta alertas reais nem monitora atividade da conta. Ela apresenta apenas informações educativas sobre segurança; verifique os canais oficiais do serviço para alertas efetivos.";
}

function getSecurityProtectionResponse() {
  return "A proteção Jumper Guard é apresentada aqui de forma demonstrativa. A tela não monitora transações em tempo real nem faz avaliações de risco reais; revise os dados de cada operação e use os controles de segurança disponíveis na sua conta.";
}

function getPixPauseResponse() {
  return "Pix com Pausa é um conceito de proteção que reserva um momento para revisar os dados antes da confirmação. Em uma demonstração, uma operação aguardando confirmação não movimenta saldo; só uma confirmação posterior mudaria seu estado.";
}

function getPixPendingResponse() {
  return "Uma transferência pode aguardar confirmação para que os dados sejam revisados, por exemplo, quando uma regra demonstrativa indica atenção adicional. Enquanto estiver pendente, ela não deve ser contabilizada como movimentação efetivada.";
}

function getBudgetingResponse() {
  return "Para organizar seus gastos, acompanhe entradas e saídas por período, agrupe despesas por categoria e defina limites realistas. Revise o extrato regularmente e considere apenas movimentações efetivadas.";
}

function getInflowOutflowResponse() {
  return "Entradas são valores que chegam à conta, como depósitos e Pix recebidos. Saídas são valores que deixam a conta, como Pix enviados. No extrato demonstrativo, operações pendentes não contam como movimentações efetivadas.";
}

export function getAssistantMockResponse(
  question: string,
  transactions: Movimentacao[],
) {
  const normalizedQuestion = normalizeQuestion(question);

  if (
    matchesQuestion(normalizedQuestion, [
      "qual e o meu saldo",
      "qual meu saldo",
      "qual e meu saldo",
      "saldo da minha conta",
      "quanto tenho de saldo",
      "quanto tenho na conta",
    ])
  ) {
    return getBalanceResponse();
  }

  if (
    matchesQuestion(normalizedQuestion, [
      "quais sao os dados da minha conta",
      "quais os dados da minha conta",
      "dados da minha conta",
      "dados da conta",
    ])
  ) {
    return getAccountResponse();
  }

  if (
    matchesQuestion(normalizedQuestion, [
      "quanto gastei nos ultimos 30 dias",
      "quanto gastei nos ultimos trinta dias",
      "gastos nos ultimos 30 dias",
      "total de saidas nos ultimos 30 dias",
    ])
  ) {
    return getOutflowsResponse(transactions);
  }

  if (
    matchesQuestion(normalizedQuestion, [
      "quais foram minhas ultimas movimentacoes",
      "minhas ultimas movimentacoes",
      "ultimas movimentacoes",
      "movimentacoes recentes",
    ])
  ) {
    return getRecentTransactionsResponse(transactions);
  }

  if (
    matchesQuestion(normalizedQuestion, [
      "quanto recebi neste mes",
      "quanto recebi esse mes",
      "total de entradas neste mes",
      "entradas deste mes",
    ])
  ) {
    return getMonthInflowsResponse(transactions);
  }

  if (
    matchesQuestion(normalizedQuestion, [
      "tenho algum alerta de seguranca",
      "tenho alerta de seguranca",
      "existe algum alerta de seguranca",
      "ha algum alerta de seguranca",
    ])
  ) {
    return getSecurityAlertResponse();
  }

  if (
    matchesQuestion(normalizedQuestion, [
      "como funciona a protecao do jumper guard",
      "como funciona a protecao do jumper",
      "como funciona a protecao",
    ])
  ) {
    return getSecurityProtectionResponse();
  }

  if (
    matchesQuestion(normalizedQuestion, [
      "o que e pix com pausa",
      "o que significa pix com pausa",
      "como funciona pix com pausa",
    ])
  ) {
    return getPixPauseResponse();
  }

  if (
    matchesQuestion(normalizedQuestion, [
      "por que uma transferencia pode ficar aguardando confirmacao",
      "por que o pix fica aguardando confirmacao",
      "por que uma transferencia fica pendente",
    ])
  ) {
    return getPixPendingResponse();
  }

  if (
    matchesQuestion(normalizedQuestion, [
      "como posso organizar meus gastos",
      "como organizar meus gastos",
      "dicas para organizar meus gastos",
    ])
  ) {
    return getBudgetingResponse();
  }

  if (
    matchesQuestion(normalizedQuestion, [
      "qual a diferenca entre entradas e saidas",
      "qual e a diferenca entre entradas e saidas",
      "diferenca entre entradas e saidas",
    ])
  ) {
    return getInflowOutflowResponse();
  }

  return fallbackResponse;
}
