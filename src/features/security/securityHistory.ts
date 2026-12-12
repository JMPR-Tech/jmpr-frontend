import type { PixResponseDTO } from "@/types/pix";

export type SecurityHistoryKind =
  | "PAUSADO"
  | "AGUARDANDO_CONFIRMACAO"
  | "CONFIRMADO"
  | "CANCELADO";

export type SecurityHistoryItem = {
  id: string;
  kind: SecurityHistoryKind;
  title: string;
  description: string;
  pending: boolean;
  dataHora: string | null;
  reasons: string[];
  pix: PixResponseDTO & { id: string };
};

const kindByStatus = {
  AGUARDANDO_VERIFICACAO: "PAUSADO",
  AGUARDANDO_CONFIRMACAO: "AGUARDANDO_CONFIRMACAO",
  CONCLUIDA: "CONFIRMADO",
  CANCELADA: "CANCELADO",
} as const satisfies Record<
  NonNullable<PixResponseDTO["status"]>,
  SecurityHistoryKind
>;

const texts: Record<SecurityHistoryKind, { title: string; description: string }> =
  {
    PAUSADO: {
      title: "Pix pausado para verificação",
      description:
        "A transferência foi segurada antes de sair da conta. Revise e decida se ela deve continuar.",
    },
    AGUARDANDO_CONFIRMACAO: {
      title: "Pix aguardando sua confirmação",
      description:
        "O Pix passou por um alerta e só será enviado depois da sua confirmação final.",
    },
    CONFIRMADO: {
      title: "Pix confirmado após alerta",
      description:
        "Você revisou o alerta e confirmou a transferência.",
    },
    CANCELADO: {
      title: "Pix cancelado após alerta",
      description:
        "A transferência foi cancelada durante a revisão e nenhum valor saiu da conta.",
    },
  };

function getReasons(pix: PixResponseDTO) {
  const reasons: string[] = [];
  if (pix.classificacaoRisco === "ALTO") {
    reasons.push("Risco alto na análise");
  }
  if (pix.avisoHorarioProtecao) {
    reasons.push("Fora do horário de proteção");
  }
  return reasons;
}

// Data do último acontecimento do Pix (confirmação, verificação ou pedido).
function getLatestDate(pix: PixResponseDTO) {
  return (
    pix.dataHoraConfirmacao ??
    pix.dataHoraVerificacao ??
    pix.dataHoraSolicitacao ??
    null
  );
}

function toTime(value: string | null) {
  const time = value ? new Date(value).getTime() : Number.NaN;
  return Number.isNaN(time) ? 0 : time;
}

/**
 * Monta o histórico com os Pix que geraram alerta: risco alto na análise ou
 * pedido fora do horário de proteção. Os Pix desta sessão vêm primeiro
 * porque refletem as decisões tomadas agora; os da API completam o resto.
 */
export function buildSecurityHistory(
  sessionPix: PixResponseDTO[],
  apiPix: PixResponseDTO[],
): SecurityHistoryItem[] {
  const byId = new Map<string, PixResponseDTO & { id: string }>();
  for (const pix of [...sessionPix, ...apiPix]) {
    if (pix.id && !byId.has(pix.id.toLowerCase())) {
      byId.set(pix.id.toLowerCase(), { ...pix, id: pix.id });
    }
  }

  const items: SecurityHistoryItem[] = [];
  for (const pix of byId.values()) {
    const reasons = getReasons(pix);
    if (!pix.status || reasons.length === 0) {
      continue;
    }

    const kind = kindByStatus[pix.status];
    items.push({
      id: pix.id,
      kind,
      ...texts[kind],
      pending: kind === "PAUSADO" || kind === "AGUARDANDO_CONFIRMACAO",
      dataHora: getLatestDate(pix),
      reasons,
      pix,
    });
  }

  return items.sort(
    (first, second) => toTime(second.dataHora) - toTime(first.dataHora),
  );
}
