import type {
  PixRecentTransfer,
  PixTransferOrigin,
} from "@/mocks/pixMockData";

export type SecurityAlertStatus = "PENDENTE" | "RESOLVIDO";
export type SecurityAlertType =
  | "PIX_PAUSE"
  | "PIX_CONFIRMED"
  | "CANCELLED_TRANSFER";
export type SecurityResolution =
  | "AGUARDANDO_CONFIRMACAO"
  | "CANCELADA"
  | "CONCLUIDA"
  | null;

export interface SecurityAlertMock {
  id: string;
  type: SecurityAlertType;
  title: string;
  description: string;
  dataHora: string;
  status: SecurityAlertStatus;
  transactionId: string | null;
  resolution: SecurityResolution;
  origem: PixTransferOrigin;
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

type RelatedPendingTransfer = Pick<PixRecentTransfer, "id" | "dataHoraSolicitacao">;

function dateDaysAgo(referenceDate: Date, daysAgo: number, hour: number) {
  const date = new Date(referenceDate);
  date.setDate(date.getDate() - daysAgo);
  date.setHours(hour, 0, 0, 0);
  return date.toISOString();
}

export const securityMockData = {
  modoProtecaoAtivo: true,
  schedule: {
    startTime: "22:00",
    endTime: "06:00",
  },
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
      id: "alerta-pix-cancelado-01",
      type: "CANCELLED_TRANSFER",
      title: "Pix cancelado após alerta",
      description:
        "A solicitação foi cancelada durante a revisão local e nenhum saldo foi movimentado.",
      dataHora: dateDaysAgo(referenceDate, 5, 11),
      status: "RESOLVIDO",
      transactionId: null,
      resolution: "CANCELADA",
      origem: "SIMULADA",
    },
  ];

  if (pendingTransfer) {
    alerts.unshift({
      id: `alerta-${pendingTransfer.id}`,
      type: "PIX_PAUSE",
      title: "Pix pausado para verificação",
      description:
        "Simulação de Pix pausado para verificação. Nenhuma confirmação ou movimentação de saldo real ocorreu.",
      dataHora: pendingTransfer.dataHoraSolicitacao,
      status: "PENDENTE",
      transactionId: pendingTransfer.id,
      resolution: null,
      origem: "SIMULADA",
    });
  }

  return alerts.sort(
    (first, second) =>
      new Date(second.dataHora).getTime() -
      new Date(first.dataHora).getTime(),
  );
}
