export type ContaResponseDTO = {
  id?: string;
  numeroConta?: string;
  tipo?: "CORRENTE" | "POUPANCA";
  status?: "ATIVA" | "BLOQUEADA" | "ENCERRADA";
  clienteId?: string;
  nomeCliente?: string;
  dataCriacao?: string;
};

export type SaldoResponseDTO = {
  contaId?: string;
  saldoDisponivel?: number;
};
