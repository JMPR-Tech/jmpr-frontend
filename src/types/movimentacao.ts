export type TipoMovimentacao =
  | "DEPOSITO"
  | "PIX_ENVIADO"
  | "PIX_RECEBIDO";

export type NaturezaMovimentacao = "ENTRADA" | "SAIDA";

export type MovimentacaoResponseDTO = {
  id?: string;
  contaId?: string;
  tipo?: TipoMovimentacao;
  natureza?: NaturezaMovimentacao;
  descricao?: string;
  valor?: number;
  dataHora?: string;
  transacaoPixId?: string;
};

export type Movimentacao = {
  id: string;
  contaId: string;
  tipo: TipoMovimentacao;
  natureza: NaturezaMovimentacao;
  descricao?: string;
  valor: number;
  dataHora: string;
  transacaoPixId?: string;
};

export type MovimentacaoQuery = {
  contaId: string;
  tipo?: TipoMovimentacao;
  dataInicio?: string;
  dataFim?: string;
};
