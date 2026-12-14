import { ApiError, apiClient } from "@/lib/api";
import { isUuid } from "@/lib/uuid";
import type {
  Movimentacao,
  MovimentacaoQuery,
  MovimentacaoResponseDTO,
  NaturezaMovimentacao,
  TipoMovimentacao,
} from "@/types/movimentacao";

const tiposMovimentacao: TipoMovimentacao[] = [
  "DEPOSITO",
  "PIX_ENVIADO",
  "PIX_RECEBIDO",
];
const naturezasMovimentacao: NaturezaMovimentacao[] = ["ENTRADA", "SAIDA"];

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isMovimentacao(value: unknown, contaId: string): value is Movimentacao {
  if (!isRecord(value)) {
    return false;
  }

  return (
    typeof value.id === "string" &&
    isUuid(value.id) &&
    typeof value.contaId === "string" &&
    isUuid(value.contaId) &&
    value.contaId.toLowerCase() === contaId.toLowerCase() &&
    typeof value.tipo === "string" &&
    tiposMovimentacao.some((tipo) => tipo === value.tipo) &&
    typeof value.natureza === "string" &&
    naturezasMovimentacao.some((natureza) => natureza === value.natureza) &&
    typeof value.valor === "number" &&
    Number.isFinite(value.valor) &&
    typeof value.dataHora === "string" &&
    !Number.isNaN(Date.parse(value.dataHora)) &&
    (value.descricao === undefined || typeof value.descricao === "string") &&
    (value.transacaoPixId === undefined ||
      value.transacaoPixId === null ||
      (typeof value.transacaoPixId === "string" &&
        isUuid(value.transacaoPixId)))
  );
}

function normalizeMovimentacao(
  value: unknown,
  contaId: string,
): Movimentacao {
  if (!isMovimentacao(value, contaId)) {
    throw new ApiError(
      "A API retornou uma movimentação inválida ou de outra conta.",
    );
  }

  return value;
}

export async function listarMovimentacoes(query: MovimentacaoQuery) {
  const params = new URLSearchParams({ contaId: query.contaId });
  if (query.tipo) {
    params.set("tipo", query.tipo);
  }
  if (query.dataInicio) {
    params.set("dataInicio", query.dataInicio);
  }
  if (query.dataFim) {
    params.set("dataFim", query.dataFim);
  }

  const response = await apiClient.get<MovimentacaoResponseDTO[]>(
    `/api/movimentacoes?${params.toString()}`,
  );
  if (!Array.isArray(response.data)) {
    throw new ApiError("A API retornou uma lista de movimentações inválida.");
  }

  const uniqueMovimentacoes = new Map<string, Movimentacao>();
  for (const item of response.data) {
    const movimentacao = normalizeMovimentacao(item, query.contaId);
    if (!uniqueMovimentacoes.has(movimentacao.id)) {
      uniqueMovimentacoes.set(movimentacao.id, movimentacao);
    }
  }

  return [...uniqueMovimentacoes.values()];
}

export async function buscarMovimentacaoPorId(id: string, contaId: string) {
  const params = new URLSearchParams({ contaId });
  const response = await apiClient.get<MovimentacaoResponseDTO>(
    `/api/movimentacoes/${encodeURIComponent(id)}?${params.toString()}`,
  );
  const movimentacao = normalizeMovimentacao(response.data, contaId);

  if (movimentacao.id.toLowerCase() !== id.toLowerCase()) {
    throw new ApiError("A API retornou outra movimentação.");
  }

  return movimentacao;
}
