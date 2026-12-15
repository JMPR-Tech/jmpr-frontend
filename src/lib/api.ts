import axios, { type InternalAxiosRequestConfig } from "axios";

// A API fica num plano gratuito que dorme sem uso: a primeira chamada pode
// levar até 1 minuto enquanto o servidor inicia.
const SERVER_STARTING_MESSAGE =
  "A conexão ainda está sendo estabelecida. Aguarde alguns instantes e tente novamente.";
const SLOW_REQUEST_MS = 5_000;
const RETRY_DELAY_MS = 2_000;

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
  if (status === 502 || status === 503 || status === 504) {
    return new ApiError(SERVER_STARTING_MESSAGE, status);
  }
  if (status !== undefined && status >= 500) {
    return new ApiError(
      "O serviço está temporariamente indisponível. Tente novamente mais tarde.",
      status,
    );
  }
  if (status === undefined) {
    if (typeof navigator !== "undefined" && !navigator.onLine) {
      return new ApiError(
        "Sem conexão com a internet. Verifique sua conexão e tente novamente.",
      );
    }
    return new ApiError(SERVER_STARTING_MESSAGE);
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

// Requisições lentas: avisa a tela (ver ServerWakeNotice) enquanto o servidor acorda.
let slowRequests = 0;
const slowListeners = new Set<() => void>();

function changeSlowRequests(delta: number) {
  slowRequests = Math.max(0, slowRequests + delta);
  slowListeners.forEach((listener) => listener());
}

export function subscribeSlowRequests(listener: () => void) {
  slowListeners.add(listener);
  return () => {
    slowListeners.delete(listener);
  };
}

export function hasSlowRequests() {
  return slowRequests > 0;
}

// Sessão expirada: uma rota que responde 401 avisa a área do cliente
// (ver LogoutSync), que leva ao login. As rotas de /api/auth tratam o
// próprio 401: no login é senha errada, no /me é só "sem sessão".
const sessionExpiredListeners = new Set<() => void>();

export function subscribeSessionExpired(listener: () => void) {
  sessionExpiredListeners.add(listener);
  return () => {
    sessionExpiredListeners.delete(listener);
  };
}

function isSessionExpired(error: unknown) {
  return (
    axios.isAxiosError(error) &&
    error.response?.status === 401 &&
    !error.config?.url?.startsWith("/api/auth/")
  );
}

type RequestTracking = {
  timer: ReturnType<typeof setTimeout>;
  slow: boolean;
  retried?: boolean;
};
const tracking = new WeakMap<InternalAxiosRequestConfig, RequestTracking>();

function startTracking(config: InternalAxiosRequestConfig) {
  const previous = tracking.get(config);
  const current: RequestTracking = {
    retried: previous?.retried,
    slow: false,
    timer: setTimeout(() => {
      current.slow = true;
      changeSlowRequests(1);
    }, SLOW_REQUEST_MS),
  };
  tracking.set(config, current);
  return config;
}

function stopTracking(config: InternalAxiosRequestConfig | undefined) {
  const current = config ? tracking.get(config) : undefined;
  if (!current) {
    return;
  }
  clearTimeout(current.timer);
  if (current.slow) {
    current.slow = false;
    changeSlowRequests(-1);
  }
}

// Só consultas (GET) são repetidas: repetir um envio poderia duplicar um Pix ou depósito.
function shouldRetry(error: unknown) {
  if (!axios.isAxiosError(error) || !error.config) {
    return false;
  }
  const status = error.response?.status;
  const startingUp =
    status === undefined || status === 502 || status === 503 || status === 504;
  return (
    startingUp &&
    error.config.method?.toLowerCase() === "get" &&
    !tracking.get(error.config)?.retried
  );
}

export const apiClient = axios.create({
  baseURL: "/backend-api",
  // Tempo suficiente para o servidor acordar.
  timeout: 90_000,
  headers: {
    "Content-Type": "application/json",
  },
});

apiClient.interceptors.request.use(startTracking);

apiClient.interceptors.response.use(
  (response) => {
    stopTracking(response.config);
    return response;
  },
  async (error: unknown) => {
    const config = axios.isAxiosError(error) ? error.config : undefined;
    stopTracking(config);

    if (config && shouldRetry(error)) {
      tracking.set(config, { ...tracking.get(config)!, retried: true });
      await new Promise((resolve) => setTimeout(resolve, RETRY_DELAY_MS));
      return apiClient.request(config);
    }

    if (isSessionExpired(error)) {
      sessionExpiredListeners.forEach((listener) => listener());
    }

    return Promise.reject(toApiError(error));
  },
);
