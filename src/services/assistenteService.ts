import { ApiError, apiClient } from "@/lib/api";
import { isUuid } from "@/lib/uuid";
import type {
  ChatRequestDTO,
  ChatResponseDTO,
  Conversa,
  ConversaDetalheResponseDTO,
  ConversaResponseDTO,
  Mensagem,
} from "@/types/assistente";

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isConversa(value: unknown): value is Conversa {
  if (!isRecord(value)) {
    return false;
  }

  return (
    typeof value.id === "string" &&
    isUuid(value.id) &&
    (value.dataCriacao === undefined ||
      (typeof value.dataCriacao === "string" &&
        !Number.isNaN(Date.parse(value.dataCriacao)))) &&
    (value.dataAtualizacao === undefined ||
      (typeof value.dataAtualizacao === "string" &&
        !Number.isNaN(Date.parse(value.dataAtualizacao))))
  );
}

function isMensagem(value: unknown): value is Mensagem {
  if (!isRecord(value)) {
    return false;
  }

  return (
    typeof value.id === "string" &&
    isUuid(value.id) &&
    (value.tipo === "CLIENTE" || value.tipo === "ASSISTENTE") &&
    typeof value.conteudo === "string" &&
    (value.dataHora === undefined ||
      (typeof value.dataHora === "string" &&
        !Number.isNaN(Date.parse(value.dataHora))))
  );
}

export async function enviarMensagem(request: ChatRequestDTO) {
  const mensagem = request.mensagem.trim();
  if (!mensagem || mensagem.length > 1000) {
    throw new ApiError(
      "A mensagem deve conter entre 1 e 1000 caracteres.",
      400,
    );
  }
  if (!isUuid(request.clienteId)) {
    throw new ApiError("O identificador do cliente é inválido.", 400);
  }
  if (request.conversaId && !isUuid(request.conversaId)) {
    throw new ApiError("O identificador da conversa é inválido.", 400);
  }

  const response = await apiClient.post<ChatResponseDTO>("/api/assistente/chat", {
    ...request,
    mensagem,
  });
  if (!isRecord(response.data)) {
    throw new ApiError("A API não retornou uma resposta válida do assistente.");
  }
  const { conversaId, mensagemId, resposta } = response.data;
  if (
    typeof conversaId !== "string" ||
    !isUuid(conversaId) ||
    typeof mensagemId !== "string" ||
    !isUuid(mensagemId) ||
    typeof resposta !== "string" ||
    !resposta.trim()
  ) {
    throw new ApiError("A API não retornou uma resposta válida do assistente.");
  }

  if (
    request.conversaId &&
    request.conversaId.toLowerCase() !== conversaId.toLowerCase()
  ) {
    throw new ApiError("A resposta pertence a outra conversa.");
  }

  return {
    conversaId,
    mensagemId,
    resposta,
    dataHora: response.data.dataHora,
  };
}

export async function listarConversas(clienteId: string) {
  if (!isUuid(clienteId)) {
    throw new ApiError("O identificador do cliente é inválido.", 400);
  }

  const response = await apiClient.get<ConversaResponseDTO[]>(
    "/api/assistente/conversas",
    { params: { clienteId } },
  );
  if (!Array.isArray(response.data) || !response.data.every(isConversa)) {
    throw new ApiError("A API retornou um histórico de conversas inválido.");
  }

  return response.data;
}

export async function buscarConversa(id: string, clienteId: string) {
  if (!isUuid(id)) {
    throw new ApiError("O identificador da conversa é inválido.", 400);
  }
  if (!isUuid(clienteId)) {
    throw new ApiError("O identificador do cliente é inválido.", 400);
  }

  const response = await apiClient.get<ConversaDetalheResponseDTO>(
    `/api/assistente/conversas/${encodeURIComponent(id)}`,
    { params: { clienteId } },
  );
  const conversa = response.data;
  if (
    !isRecord(conversa) ||
    typeof conversa.id !== "string" ||
    conversa.id.toLowerCase() !== id.toLowerCase() ||
    !Array.isArray(conversa.mensagens) ||
    !conversa.mensagens.every(isMensagem)
  ) {
    throw new ApiError("A API retornou uma conversa inválida.");
  }

  return {
    id,
    dataCriacao: conversa.dataCriacao,
    dataAtualizacao: conversa.dataAtualizacao,
    mensagens: conversa.mensagens,
  };
}
