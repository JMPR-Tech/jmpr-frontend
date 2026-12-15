export type ChatRequestDTO = {
  clienteId: string;
  conversaId?: string;
  mensagem: string;
};

export type ChatResponseDTO = {
  conversaId?: string;
  mensagemId?: string;
  resposta?: string;
  dataHora?: string;
};

export type ConversaResponseDTO = {
  id?: string;
  dataCriacao?: string;
  dataAtualizacao?: string;
};

export type MensagemResponseDTO = {
  id?: string;
  tipo?: "CLIENTE" | "ASSISTENTE";
  conteudo?: string;
  dataHora?: string;
};

export type ConversaDetalheResponseDTO = ConversaResponseDTO & {
  mensagens?: MensagemResponseDTO[];
};

export type Conversa = {
  id: string;
  dataCriacao?: string;
  dataAtualizacao?: string;
};

export type Mensagem = {
  id: string;
  tipo: "CLIENTE" | "ASSISTENTE";
  conteudo: string;
  dataHora?: string;
};
