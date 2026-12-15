import type { PixResponseDTO, StatusPix } from "@/types/pix";

const PIX_OPERATIONS_KEY = "jumper-guard:pix-operations";
// O sessionStorage não avisa a própria aba quando muda: este evento avisa
// as telas abertas (Pix, Segurança) para mostrarem o status mais recente.
const PIX_OPERATIONS_CHANGE_EVENT = "jumper-guard:pix-operations-change";
// Guarda também os Pix já concluídos ou cancelados (para a tela de Pix e o
// histórico de segurança), limitado aos mais recentes.
const MAX_PIX_OPERATIONS = 20;
const statuses: StatusPix[] = [
  "AGUARDANDO_VERIFICACAO",
  "AGUARDANDO_CONFIRMACAO",
  "CONCLUIDA",
  "CANCELADA",
];
const uuidPattern =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export type CurrentPixOperation = {
  accountId: string;
  pix: PixResponseDTO & { id: string; status: StatusPix };
};

function isPixResponse(
  value: unknown,
): value is PixResponseDTO & { id: string; status: StatusPix } {
  if (!value || typeof value !== "object") {
    return false;
  }

  const pix = value as Partial<PixResponseDTO>;
  return (
    typeof pix.id === "string" &&
    uuidPattern.test(pix.id) &&
    typeof pix.status === "string" &&
    statuses.some((status) => status === pix.status)
  );
}

function isCurrentPixOperation(value: unknown): value is CurrentPixOperation {
  if (!value || typeof value !== "object") {
    return false;
  }

  const operation = value as Partial<CurrentPixOperation>;
  return (
    typeof operation.accountId === "string" &&
    uuidPattern.test(operation.accountId) &&
    isPixResponse(operation.pix) &&
    (!operation.pix.contaOrigemId ||
      operation.pix.contaOrigemId.toLowerCase() ===
        operation.accountId.toLowerCase())
  );
}

function notifyChange() {
  window.dispatchEvent(new Event(PIX_OPERATIONS_CHANGE_EVENT));
}

export function parsePixOperations(
  stored: string | null,
): CurrentPixOperation[] {
  if (!stored) {
    return [];
  }

  const parsed: unknown = JSON.parse(stored);
  if (!Array.isArray(parsed) || !parsed.every(isCurrentPixOperation)) {
    throw new Error("Os Pix desta sessão não puderam ser carregados.");
  }

  return parsed;
}

export function getCurrentPixOperations(): CurrentPixOperation[] {
  if (typeof window === "undefined") {
    return [];
  }

  return parsePixOperations(window.sessionStorage.getItem(PIX_OPERATIONS_KEY));
}

// Para useSyncExternalStore: o texto guardado muda a cada atualização.
export function getCurrentPixOperationsSnapshot() {
  try {
    return window.sessionStorage.getItem(PIX_OPERATIONS_KEY);
  } catch {
    return null;
  }
}

export function subscribeCurrentPixOperations(listener: () => void) {
  window.addEventListener(PIX_OPERATIONS_CHANGE_EVENT, listener);
  return () =>
    window.removeEventListener(PIX_OPERATIONS_CHANGE_EVENT, listener);
}

export function saveCurrentPixOperation(
  pix: PixResponseDTO,
  accountId: string,
) {
  if (
    typeof window === "undefined" ||
    !uuidPattern.test(accountId) ||
    !isPixResponse(pix) ||
    (pix.contaOrigemId &&
      pix.contaOrigemId.toLowerCase() !== accountId.toLowerCase())
  ) {
    throw new Error("Não foi possível guardar os dados deste Pix na sessão.");
  }

  const operations = getCurrentPixOperations();
  const operation = { accountId, pix };
  const updated = [
    operation,
    ...operations.filter((current) => current.pix.id !== pix.id),
  ].slice(0, MAX_PIX_OPERATIONS);
  window.sessionStorage.setItem(PIX_OPERATIONS_KEY, JSON.stringify(updated));
  notifyChange();
}

// Atualiza o status de um Pix que esta aba já acompanha (o de baixo risco,
// confirmado direto na tela de Pix, não entra na lista).
export function updateTrackedPixOperation(
  pix: PixResponseDTO,
  accountId: string,
) {
  if (getCurrentPixOperations().some((current) => current.pix.id === pix.id)) {
    saveCurrentPixOperation(pix, accountId);
  }
}

export function clearCurrentPixOperations() {
  if (typeof window === "undefined") {
    return;
  }

  window.sessionStorage.removeItem(PIX_OPERATIONS_KEY);
  notifyChange();
}

export function removeCurrentPixOperation(id: string) {
  if (typeof window === "undefined") {
    return;
  }

  const updated = getCurrentPixOperations().filter(
    (operation) => operation.pix.id !== id,
  );
  if (updated.length === 0) {
    window.sessionStorage.removeItem(PIX_OPERATIONS_KEY);
    return;
  }

  window.sessionStorage.setItem(PIX_OPERATIONS_KEY, JSON.stringify(updated));
}
