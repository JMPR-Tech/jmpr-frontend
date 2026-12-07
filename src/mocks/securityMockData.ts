import type { PixRecentTransfer } from "@/mocks/pixMockData";

export type SecurityAlertStatus = "PENDENTE" | "RESOLVIDO";
export type SecurityAlertType = "PIX_PAUSE" | "DEVICE" | "CANCELLED_TRANSFER";
export type SecurityResolution = "CANCELADA" | "CONCLUIDA" | null;

export interface SecurityAlertMock {
  id: string;
  type: SecurityAlertType;
  title: string;
  description: string;
  dataHora: string;
  status: SecurityAlertStatus;
  transactionId: string | null;
  resolution: SecurityResolution;
}

export type SecurityGuidanceId =
  | "urgency"
  | "recipient"
  | "privacy"
  | "known-channel";

type SecurityGuidanceItem = {
  id: SecurityGuidanceId;
  title: string;
  description: string;
};

type RelatedPendingTransfer = Pick<
  PixRecentTransfer,
  "id" | "dataHoraSolicitacao"
>;

function dateDaysAgo(referenceDate: Date, daysAgo: number, hour: number) {
  const date = new Date(referenceDate);
  date.setDate(date.getDate() - daysAgo);
  date.setHours(hour, 0, 0, 0);
  return date.toISOString();
}

const pauseReasons: Record<string, string[]> = {
  "pix-recente-03": [
    "Primeira transferência demonstrativa para este destinatário.",
    "Valor acima do padrão habitual da demonstração.",
    "Chave Pix cadastrada recentemente no cenário fictício.",
  ],
};

export const securityMockData = {
  protectionEnabled: true,
  pixPauseEnabled: true,
  schedule: {
    enabled: true,
    startTime: "22:00",
    endTime: "06:00",
    selectedDays: [1, 2, 3, 4, 5],
  },
  pauseReasons,
  guidance: [
    {
      id: "urgency",
      title: "Desconfie de urgência",
      description:
        "Golpistas pressionam para você agir rápido. Pare e confirme por outro canal.",
    },
    {
      id: "recipient",
      title: "Confira o destinatário",
      description:
        "Leia o nome completo de quem recebe antes de confirmar um Pix.",
    },
    {
      id: "privacy",
      title: "Proteja seus dados",
      description:
        "Não compartilhe senhas, códigos ou informações de autenticação.",
    },
    {
      id: "known-channel",
      title: "Confirme por canais conhecidos",
      description:
        "Se receber uma solicitação suspeita, entre em contato com a pessoa por um canal que você já conhece.",
    },
  ] satisfies SecurityGuidanceItem[],
};

export function createSecurityAlertMocks(
  referenceDate = new Date(),
  pendingTransfers: RelatedPendingTransfer[] = [],
): SecurityAlertMock[] {
  const pendingTransfer = pendingTransfers[0];
  const alerts: SecurityAlertMock[] = [
    {
      id: "alerta-dispositivo-01",
      type: "DEVICE",
      title: "Novo dispositivo reconhecido",
      description:
        "Registro fictício para demonstração. Esta tela não reconheceu nem conectou um dispositivo real.",
      dataHora: dateDaysAgo(referenceDate, 2, 14),
      status: "RESOLVIDO",
      transactionId: null,
      resolution: null,
    },
    {
      id: "alerta-pix-cancelado-01",
      type: "CANCELLED_TRANSFER",
      title: "Exemplo: Pix cancelado após alerta",
      description:
        "Exemplo fictício de uma solicitação cancelada durante a revisão. Nenhum saldo foi movimentado.",
      dataHora: dateDaysAgo(referenceDate, 5, 11),
      status: "RESOLVIDO",
      transactionId: null,
      resolution: "CANCELADA",
    },
  ];

  if (pendingTransfer) {
    alerts.unshift({
      id: `alerta-${pendingTransfer.id}`,
      type: "PIX_PAUSE",
      title: "Pix pausado para verificação",
      description:
        "Transferência demonstrativa aguardando revisão. Confira os dados e escolha cancelar ou prosseguir para confirmação.",
      dataHora: pendingTransfer.dataHoraSolicitacao,
      status: "PENDENTE",
      transactionId: pendingTransfer.id,
      resolution: null,
    });
  }

  return alerts.sort(
    (first, second) =>
      new Date(second.dataHora).getTime() -
      new Date(first.dataHora).getTime(),
  );
}
