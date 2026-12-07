export type TipoMovimentacao =
  | "DEPOSITO"
  | "PIX_ENVIADO"
  | "PIX_RECEBIDO";

export type NaturezaMovimentacao = "ENTRADA" | "SAIDA";

export interface Movimentacao {
  id: string;
  tipo: TipoMovimentacao;
  natureza: NaturezaMovimentacao;
  descricao?: string;
  valor: number;
  dataHora: string;
}

type MockMovimentacao = Omit<Movimentacao, "dataHora"> & {
  diasAtras: number;
  hora: number;
  minuto: number;
};

const mockMovimentacoes: MockMovimentacao[] = [
  {
    id: "mov-001",
    tipo: "DEPOSITO",
    natureza: "ENTRADA",
    descricao: "Depósito recebido",
    valor: 1250,
    diasAtras: 0,
    hora: 9,
    minuto: 42,
  },
  {
    id: "mov-002",
    tipo: "PIX_ENVIADO",
    natureza: "SAIDA",
    descricao: "Pix enviado",
    valor: 86.5,
    diasAtras: 1,
    hora: 16,
    minuto: 18,
  },
  {
    id: "mov-003",
    tipo: "PIX_RECEBIDO",
    natureza: "ENTRADA",
    descricao: "Pix recebido",
    valor: 320,
    diasAtras: 4,
    hora: 11,
    minuto: 6,
  },
  {
    id: "mov-004",
    tipo: "DEPOSITO",
    natureza: "ENTRADA",
    descricao: "Depósito recebido",
    valor: 540.75,
    diasAtras: 6,
    hora: 10,
    minuto: 30,
  },
  {
    id: "mov-005",
    tipo: "PIX_ENVIADO",
    natureza: "SAIDA",
    descricao: "Pix enviado",
    valor: 45.9,
    diasAtras: 9,
    hora: 14,
    minuto: 2,
  },
  {
    id: "mov-006",
    tipo: "PIX_RECEBIDO",
    natureza: "ENTRADA",
    descricao: "Pix recebido",
    valor: 110,
    diasAtras: 13,
    hora: 8,
    minuto: 55,
  },
  {
    id: "mov-007",
    tipo: "DEPOSITO",
    natureza: "ENTRADA",
    descricao: "Depósito recebido",
    valor: 700,
    diasAtras: 17,
    hora: 12,
    minuto: 25,
  },
  {
    id: "mov-008",
    tipo: "PIX_ENVIADO",
    natureza: "SAIDA",
    descricao: "Pix enviado",
    valor: 28,
    diasAtras: 21,
    hora: 18,
    minuto: 12,
  },
  {
    id: "mov-009",
    tipo: "PIX_RECEBIDO",
    natureza: "ENTRADA",
    descricao: "Pix recebido",
    valor: 265.4,
    diasAtras: 25,
    hora: 9,
    minuto: 17,
  },
  {
    id: "mov-010",
    tipo: "DEPOSITO",
    natureza: "ENTRADA",
    descricao: "Depósito recebido",
    valor: 950,
    diasAtras: 29,
    hora: 13,
    minuto: 44,
  },
  {
    id: "mov-011",
    tipo: "PIX_ENVIADO",
    natureza: "SAIDA",
    descricao: "Pix enviado",
    valor: 143.7,
    diasAtras: 34,
    hora: 10,
    minuto: 3,
  },
  {
    id: "mov-012",
    tipo: "PIX_RECEBIDO",
    natureza: "ENTRADA",
    descricao: "Pix recebido",
    valor: 89.9,
    diasAtras: 39,
    hora: 15,
    minuto: 36,
  },
  {
    id: "mov-013",
    tipo: "DEPOSITO",
    natureza: "ENTRADA",
    descricao: "Depósito recebido",
    valor: 400,
    diasAtras: 44,
    hora: 11,
    minuto: 8,
  },
  {
    id: "mov-014",
    tipo: "PIX_ENVIADO",
    natureza: "SAIDA",
    descricao: "Pix enviado",
    valor: 65.2,
    diasAtras: 49,
    hora: 17,
    minuto: 51,
  },
  {
    id: "mov-015",
    tipo: "PIX_RECEBIDO",
    natureza: "ENTRADA",
    descricao: "Pix recebido",
    valor: 720,
    diasAtras: 55,
    hora: 9,
    minuto: 28,
  },
  {
    id: "mov-016",
    tipo: "DEPOSITO",
    natureza: "ENTRADA",
    descricao: "Depósito recebido",
    valor: 310.5,
    diasAtras: 62,
    hora: 14,
    minuto: 13,
  },
  {
    id: "mov-017",
    tipo: "PIX_ENVIADO",
    natureza: "SAIDA",
    descricao: "Pix enviado",
    valor: 52,
    diasAtras: 69,
    hora: 12,
    minuto: 40,
  },
  {
    id: "mov-018",
    tipo: "PIX_RECEBIDO",
    natureza: "ENTRADA",
    descricao: "Pix recebido",
    valor: 175,
    diasAtras: 76,
    hora: 8,
    minuto: 19,
  },
  {
    id: "mov-019",
    tipo: "DEPOSITO",
    natureza: "ENTRADA",
    descricao: "Depósito recebido",
    valor: 1200,
    diasAtras: 84,
    hora: 16,
    minuto: 5,
  },
  {
    id: "mov-020",
    tipo: "PIX_ENVIADO",
    natureza: "SAIDA",
    descricao: "Pix enviado",
    valor: 19.99,
    diasAtras: 89,
    hora: 10,
    minuto: 57,
  },
];

export function createStatementMockData(referenceDate = new Date()) {
  return mockMovimentacoes.map(
    ({ diasAtras, hora, minuto, ...movimentacao }) => {
      const dataHora = new Date(referenceDate);
      dataHora.setDate(dataHora.getDate() - diasAtras);
      dataHora.setHours(hora, minuto, 0, 0);

      return {
        ...movimentacao,
        dataHora: dataHora.toISOString(),
      };
    },
  ) satisfies Movimentacao[];
}
