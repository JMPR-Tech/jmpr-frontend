export type StatusDeposito = "CONCLUIDO";

export type DepositoRequestDTO = {
  contaId: string;
  valor: number;
};

export type DepositoResponseDTO = {
  id?: string;
  contaId?: string;
  valor?: number;
  status?: StatusDeposito | string;
  dataHora?: string;
};
