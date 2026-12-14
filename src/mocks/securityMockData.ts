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
