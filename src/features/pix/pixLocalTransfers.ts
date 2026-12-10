import type {
  PixRecentTransfer,
  StatusPix,
} from "@/mocks/pixMockData";

const storageKey = "jumper-guard:pix-transfers";
const statuses: StatusPix[] = [
  "AGUARDANDO_VERIFICACAO",
  "AGUARDANDO_CONFIRMACAO",
  "CONCLUIDA",
  "CANCELADA",
];
const emptyTransfers: PixRecentTransfer[] = [];
const listeners = new Set<() => void>();
let cachedSerializedTransfers: string | null | undefined;
let cachedTransfers: PixRecentTransfer[] = emptyTransfers;

type StoredPixTransfer =
  Omit<PixRecentTransfer, "origem" | "simulacaoAltoRisco"> &
  Partial<Pick<PixRecentTransfer, "origem" | "simulacaoAltoRisco">>;

function isPixRecentTransfer(value: unknown): value is StoredPixTransfer {
  if (!value || typeof value !== "object") {
    return false;
  }

  const transfer = value as Partial<PixRecentTransfer>;
  return (
    typeof transfer.id === "string" &&
    typeof transfer.contaOrigem === "string" &&
    typeof transfer.contaDestino === "string" &&
    typeof transfer.valor === "number" &&
    Number.isFinite(transfer.valor) &&
    typeof transfer.descricao === "string" &&
    typeof transfer.status === "string" &&
    statuses.includes(transfer.status as StatusPix) &&
    typeof transfer.dataHoraSolicitacao === "string" &&
    (typeof transfer.dataHoraConfirmacao === "string" ||
      transfer.dataHoraConfirmacao === null) &&
    typeof transfer.destinatarioNome === "string" &&
    (transfer.direcao === "ENVIADO" || transfer.direcao === "RECEBIDO") &&
    (transfer.origem === undefined ||
      transfer.origem === "REAL" ||
      transfer.origem === "SIMULADA") &&
    (transfer.simulacaoAltoRisco === undefined ||
      typeof transfer.simulacaoAltoRisco === "boolean")
  );
}

function parseLocalPixTransfers(serializedTransfers: string | null) {
  if (!serializedTransfers) {
    return [];
  }

  let parsedTransfers: unknown;
  try {
    parsedTransfers = JSON.parse(serializedTransfers);
  } catch (error) {
    if (!(error instanceof SyntaxError)) {
      throw error;
    }

    console.error("Os registros Pix locais não puderam ser lidos.", error);
    return [];
  }

  if (!Array.isArray(parsedTransfers)) {
    console.error("Os registros Pix locais têm um formato inválido.");
    return [];
  }

  const transfers = parsedTransfers
    .filter(isPixRecentTransfer)
    .map(
      (transfer): PixRecentTransfer => ({
        ...transfer,
        origem: transfer.origem ?? "SIMULADA",
        simulacaoAltoRisco: transfer.simulacaoAltoRisco ?? false,
      }),
    );
  if (transfers.length !== parsedTransfers.length) {
    console.error("Um ou mais registros Pix locais têm campos inválidos.");
  }

  return transfers;
}

export function getLocalPixTransfersSnapshot() {
  const serializedTransfers = window.localStorage.getItem(storageKey);
  if (serializedTransfers !== cachedSerializedTransfers) {
    cachedSerializedTransfers = serializedTransfers;
    cachedTransfers = parseLocalPixTransfers(serializedTransfers);
  }

  return cachedTransfers;
}

export function getServerPixTransfersSnapshot() {
  return emptyTransfers;
}

export function subscribeToLocalPixTransfers(listener: () => void) {
  listeners.add(listener);
  function handleStorageChange(event: StorageEvent) {
    if (event.key === storageKey) {
      listener();
    }
  }

  window.addEventListener("storage", handleStorageChange);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", handleStorageChange);
  };
}

export function saveLocalPixTransfer(transfer: PixRecentTransfer) {
  if (transfer.origem !== "SIMULADA") {
    throw new Error("Somente transferências simuladas podem ser salvas localmente.");
  }

  const transfers = getLocalPixTransfersSnapshot();
  const updatedTransfers = [
    transfer,
    ...transfers.filter(
      (current) =>
        current.id !== transfer.id || current.origem !== transfer.origem,
    ),
  ];
  const serializedTransfers = JSON.stringify(updatedTransfers);
  window.localStorage.setItem(storageKey, serializedTransfers);
  cachedSerializedTransfers = serializedTransfers;
  cachedTransfers = updatedTransfers;
  listeners.forEach((listener) => listener());
}

export function mergePixTransfers(
  initialTransfers: PixRecentTransfer[],
  localTransfers: PixRecentTransfer[],
) {
  const byId = new Map(
    [...initialTransfers, ...localTransfers].map((transfer) => [
      `${transfer.origem}:${transfer.id}`,
      transfer,
    ]),
  );

  return [...byId.values()].sort(
    (first, second) =>
      new Date(second.dataHoraSolicitacao).getTime() -
      new Date(first.dataHoraSolicitacao).getTime(),
  );
}
