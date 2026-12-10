export type StatusPix =
  | "AGUARDANDO_VERIFICACAO"
  | "AGUARDANDO_CONFIRMACAO"
  | "CONCLUIDA"
  | "CANCELADA";

export type PixTransferOrigin = "REAL" | "SIMULADA";

export interface TransacaoPix {
  id: string;
  contaOrigem: string;
  contaDestino: string;
  valor: number;
  descricao: string;
  status: StatusPix;
  dataHoraSolicitacao: string;
  dataHoraConfirmacao: string | null;
  origem: PixTransferOrigin;
  simulacaoAltoRisco: boolean;
}

export type PixKeyType = "CPF" | "E-MAIL" | "TELEFONE";

type PixRecipientKey = {
  tipo: PixKeyType;
  valor: string;
};

export interface PixRecipient {
  id: string;
  nome: string;
  conta: {
    id: string;
    instituicao: string;
    agencia: string;
    numero: string;
  };
  chaves: PixRecipientKey[];
}

export type PixRecentTransfer = TransacaoPix & {
  destinatarioNome: string;
  direcao: "ENVIADO" | "RECEBIDO";
};

type PixRecentTransferMock = Omit<
  PixRecentTransfer,
  "dataHoraSolicitacao" | "dataHoraConfirmacao"
> & {
  diasAtras: number;
  hora: number;
  minuto: number;
};

function normalizePixKey(value: string, type: PixKeyType) {
  return type === "E-MAIL"
    ? value.trim().toLowerCase()
    : value.replace(/\D/g, "");
}

function getPixKeyType(value: string): PixKeyType | null {
  const trimmedValue = value.trim();

  if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedValue)) {
    return "E-MAIL";
  }

  if (/^\d{3}\.?\d{3}\.?\d{3}-?\d{2}$/.test(trimmedValue)) {
    return "CPF";
  }

  const digits = trimmedValue.replace(/\D/g, "");
  if (/^\+?[\d\s()-]+$/.test(trimmedValue) && digits.length >= 10 && digits.length <= 13) {
    return "TELEFONE";
  }

  return null;
}

export function findPixRecipientByKey(value: string, expectedType?: PixKeyType) {
  const type = getPixKeyType(value);

  if (!type || (expectedType && type !== expectedType)) {
    return null;
  }

  const normalizedValue = normalizePixKey(value, type);

  return (
    pixMockData.contatos.find((contact) =>
      contact.chaves.some(
        (key) =>
          key.tipo === type &&
          normalizePixKey(key.valor, type) === normalizedValue,
      ),
    ) ?? null
  );
}

const contatos: PixRecipient[] = [
  {
    id: "contato-joao",
    nome: "João Silva",
    conta: {
      id: "conta-demo-joao",
      instituicao: "Jumper Guard (simulada)",
      agencia: "0001",
      numero: "•••• 2048-1",
    },
    chaves: [
      { tipo: "CPF", valor: "111.222.333-44" },
      { tipo: "E-MAIL", valor: "joao.silva@example.test" },
      { tipo: "TELEFONE", valor: "(11) 90000-0001" },
    ],
  },
  {
    id: "contato-maria",
    nome: "Maria Souza",
    conta: {
      id: "conta-demo-maria",
      instituicao: "Jumper Guard (simulada)",
      agencia: "0001",
      numero: "•••• 3186-2",
    },
    chaves: [
      { tipo: "CPF", valor: "222.333.444-55" },
      { tipo: "E-MAIL", valor: "maria.souza@example.test" },
      { tipo: "TELEFONE", valor: "(21) 90000-0002" },
    ],
  },
  {
    id: "contato-ana",
    nome: "Ana Beatriz Lima",
    conta: {
      id: "conta-demo-ana",
      instituicao: "Jumper Guard (simulada)",
      agencia: "0001",
      numero: "•••• 4620-3",
    },
    chaves: [
      { tipo: "CPF", valor: "333.444.555-66" },
      { tipo: "E-MAIL", valor: "ana.lima@example.test" },
      { tipo: "TELEFONE", valor: "(31) 90000-0003" },
    ],
  },
];

const recentTransferMocks: PixRecentTransferMock[] = [
  {
    id: "pix-recente-01",
    contaOrigem: "conta-demo-origem",
    contaDestino: "conta-demo-joao",
    valor: 86.5,
    descricao: "Almoço",
    status: "CONCLUIDA",
    destinatarioNome: "João Silva",
    direcao: "ENVIADO",
    origem: "SIMULADA",
    simulacaoAltoRisco: false,
    diasAtras: 0,
    hora: 10,
    minuto: 42,
  },
  {
    id: "pix-recente-02",
    contaOrigem: "conta-demo-maria",
    contaDestino: "conta-demo-origem",
    valor: 320,
    descricao: "Divisão do jantar",
    status: "CONCLUIDA",
    destinatarioNome: "Maria Souza",
    direcao: "RECEBIDO",
    origem: "SIMULADA",
    simulacaoAltoRisco: false,
    diasAtras: 1,
    hora: 16,
    minuto: 18,
  },
  {
    id: "pix-recente-03",
    contaOrigem: "conta-demo-origem",
    contaDestino: "conta-demo-ana",
    valor: 1250,
    descricao: "Transferência",
    status: "AGUARDANDO_CONFIRMACAO",
    destinatarioNome: "Ana Beatriz Lima",
    direcao: "ENVIADO",
    origem: "SIMULADA",
    simulacaoAltoRisco: true,
    diasAtras: 1,
    hora: 9,
    minuto: 5,
  },
  {
    id: "pix-recente-04",
    contaOrigem: "conta-demo-origem",
    contaDestino: "conta-demo-maria",
    valor: 45.9,
    descricao: "Café",
    status: "CONCLUIDA",
    destinatarioNome: "Maria Souza",
    direcao: "ENVIADO",
    origem: "SIMULADA",
    simulacaoAltoRisco: false,
    diasAtras: 3,
    hora: 14,
    minuto: 2,
  },
];

export const pixMockData = {
  contatos,
  risk: {
    highRiskAmountThreshold: 1000,
  },
};

export function createPixRecentTransfers(referenceDate = new Date()) {
  return recentTransferMocks
    .map(({ diasAtras, hora, minuto, ...transfer }) => {
      const requestDate = new Date(referenceDate);
      requestDate.setDate(requestDate.getDate() - diasAtras);
      requestDate.setHours(hora, minuto, 0, 0);

      return {
        ...transfer,
        dataHoraSolicitacao: requestDate.toISOString(),
        dataHoraConfirmacao:
          transfer.status === "CONCLUIDA" ? requestDate.toISOString() : null,
      };
    })
    .sort(
      (first, second) =>
        new Date(second.dataHoraSolicitacao).getTime() -
        new Date(first.dataHoraSolicitacao).getTime(),
    ) satisfies PixRecentTransfer[];
}
