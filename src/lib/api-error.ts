export type NormalizedApiError = {
  message: string;
  retryable: boolean;
  fieldErrors: Record<string, string>;
};

type ApiErrorInput = {
  status?: number;
  code?: string;
  fieldErrors?: Record<string, string>;
};

export function normalizeApiError(error: unknown): NormalizedApiError {
  let status: number | undefined;
  let fieldErrors: Record<string, string> = {};

  if (error instanceof Response) {
    status = error.status;
  } else if (typeof error === "object" && error !== null) {
    const candidate = error as ApiErrorInput & { response?: { status?: number } };
    status = candidate.status ?? candidate.response?.status;
    fieldErrors = candidate.fieldErrors ?? {};
  }

  if (typeof error === "object" && error !== null && "name" in error) {
    const name = String((error as { name?: unknown }).name);
    if (name === "TimeoutError" || name === "AbortError") {
      return {
        message: "A conexão demorou mais que o esperado. Tente novamente.",
        retryable: true,
        fieldErrors,
      };
    }
  }

  if (status === 422 || status === 400) {
    return {
      message: "Confira os dados informados e tente novamente.",
      retryable: false,
      fieldErrors,
    };
  }

  if (status === 401 || status === 403) {
    return {
      message: "Não foi possível autorizar esta operação.",
      retryable: false,
      fieldErrors,
    };
  }

  if (status !== undefined && status >= 500) {
    return {
      message: "O serviço está indisponível no momento. Tente novamente.",
      retryable: true,
      fieldErrors,
    };
  }

  if (typeof error === "object" && error !== null) {
    const name = "name" in error ? String(error.name) : "";
    if (name === "TypeError") {
      return {
        message: "Não foi possível conectar ao serviço. Verifique sua conexão.",
        retryable: true,
        fieldErrors,
      };
    }
  }

  return {
    message: "Não foi possível concluir a operação.",
    retryable: false,
    fieldErrors,
  };
}
