export type TipoChavePix = "CPF" | "EMAIL" | "CELULAR";

export type StatusPix =
  | "AGUARDANDO_VERIFICACAO"
  | "AGUARDANDO_CONFIRMACAO"
  | "CONCLUIDA"
  | "CANCELADA";

export type ClassificacaoRiscoPix = "BAIXO" | "ALTO";
export type DecisaoVerificacaoPix = "APROVAR" | "CANCELAR";

export type PixRequestDTO = {
  contaOrigemId: string;
  tipoChavePix: TipoChavePix;
  chavePix: string;
  valor: number;
  descricao?: string;
};

export type PixVerificacaoRequestDTO = {
  decisao: DecisaoVerificacaoPix;
};

export type PixResponseDTO = {
  id?: string;
  contaOrigemId?: string;
  contaDestinoId?: string;
  nomeDestinatario?: string | null;
  chavePixMascarada?: string | null;
  valor?: number;
  descricao?: string | null;
  status?: StatusPix;
  classificacaoRisco?: ClassificacaoRiscoPix | null;
  avisoHorarioProtecao?: boolean;
  dataHoraSolicitacao?: string | null;
  dataHoraVerificacao?: string | null;
  dataHoraConfirmacao?: string | null;
};
