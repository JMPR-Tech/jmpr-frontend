import axios from "axios";

export class ApiError extends Error {
  constructor(
    message: string,
    public readonly status?: number,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

function getResponseMessage(data: unknown) {
  if (!data || typeof data !== "object" || !("mensagem" in data)) {
    return undefined;
  }

  const { mensagem } = data;
  if (
    typeof mensagem !== "string" ||
    !mensagem.trim() ||
    mensagem.length > 240 ||
    /[\r\n]|\b(?:exception|stack trace)\b|\bat\s+[\w.$]+\(/i.test(mensagem)
  ) {
    return undefined;
  }

  return mensagem.trim();
}

function toApiError(error: unknown): ApiError {
  if (!axios.isAxiosError<unknown>(error)) {
    return new ApiError("Não foi possível concluir a solicitação.");
  }

  const status = error.response?.status;
  const responseMessage =
    status !== undefined && status < 500
      ? getResponseMessage(error.response?.data)
      : undefined;

  if (responseMessage) {
    return new ApiError(responseMessage, status);
  }

  if (status === 400) {
    return new ApiError(
      "Os dados informados não foram aceitos. Revise os campos e tente novamente.",
      status,
    );
  }
  if (status === 404) {
    return new ApiError(
      "O recurso solicitado não foi encontrado. Tente novamente mais tarde.",
      status,
    );
  }
  if (status !== undefined && status >= 500) {
    return new ApiError(
      "O serviço está temporariamente indisponível. Tente novamente mais tarde.",
      status,
    );
  }
  if (status === undefined) {
    return new ApiError(
      "Não foi possível conectar à API. Verifique sua conexão e tente novamente.",
    );
  }

  return new ApiError(
    "Não foi possível concluir a solicitação. Tente novamente.",
    status,
  );
}

export function getApiErrorMessage(error: unknown) {
  return error instanceof ApiError
    ? error.message
    : "Não foi possível concluir a solicitação. Tente novamente.";
}

export const apiClient = axios.create({
  baseURL: "/backend-api",
  timeout: 30_000,
  headers: {
    "Content-Type": "application/json",
  },
});

apiClient.interceptors.response.use(
  (response) => response,
  (error: unknown) => Promise.reject(toApiError(error)),
);
