export type ClienteRequestDTO = {
  nomeCompleto: string;
  cpf: string;
  email: string;
  telefone: string;
  dataNascimento: string;
  senha: string;
  endereco?: string;
};

export type ClienteResponseDTO = {
  id?: string;
  nomeCompleto?: string;
  cpf?: string;
  email?: string;
  telefone?: string;
  dataNascimento?: string;
  endereco?: string;
  dataCriacao?: string;
};
