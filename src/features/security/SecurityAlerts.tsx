import {
  BellRing,
  CircleCheck,
  CirclePause,
} from "lucide-react";
import { formatDateTime } from "@/features/pix/pixFormatting";
import type {
  SecurityAlertMock,
  SecurityAlertType,
} from "@/mocks/securityMockData";

type SecurityAlertsProps = {
  alerts: SecurityAlertMock[];
  onView: (alert: SecurityAlertMock) => void;
};

const alertIcons = {
  PIX_PAUSE: CirclePause,
  PIX_CONFIRMED: CircleCheck,
  CANCELLED_TRANSFER: CircleCheck,
} satisfies Record<SecurityAlertType, typeof BellRing>;

const alertStatus = {
  PENDENTE: "Pendente",
  RESOLVIDO: "Resolvido",
} satisfies Record<SecurityAlertMock["status"], string>;

function getAlertDescription(alert: SecurityAlertMock) {
  if (alert.resolution === "AGUARDANDO_CONFIRMACAO") {
    return "Aguardando confirmação";
  }
  if (alert.resolution === "CANCELADA") {
    return "Cancelada";
  }
  if (alert.resolution === "CONCLUIDA") {
    return "Concluída";
  }
  return alertStatus[alert.status];
}

export function SecurityAlerts({ alerts, onView }: SecurityAlertsProps) {
  return (
    <section aria-labelledby="security-alerts-title">
      <div>
        <h2
          id="security-alerts-title"
          className="text-lg font-semibold tracking-tight"
        >
          Histórico de atividades de segurança
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Registros de operações e eventos de proteção.
        </p>
      </div>

      {alerts.length > 0 ? (
        <ul className="mt-3 divide-y divide-border rounded-2xl border border-border bg-white px-4 shadow-sm sm:px-6">
          {alerts.map((alert) => {
            const Icon = alertIcons[alert.type];

            return (
              <li
                key={alert.id}
                className="flex flex-col gap-3 py-4 sm:flex-row sm:items-center sm:justify-between sm:gap-5"
              >
                <div className="flex min-w-0 items-start gap-3">
                  <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                    <Icon aria-hidden="true" className="size-5" />
                  </span>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-sm font-semibold">{alert.title}</h3>
                      <span
                        className={`rounded-full px-2.5 py-1 text-[11px] font-medium ${
                          alert.status === "PENDENTE"
                            ? "bg-amber-100 text-amber-900"
                            : "bg-emerald-100 text-emerald-800"
                        }`}
                      >
                        {alertStatus[alert.status]}
                      </span>
                      {alert.origem === "SIMULADA" ? (
                        <span className="rounded-full bg-primary/10 px-2.5 py-1 text-[11px] font-medium text-primary">
                          Simulação de demonstração
                        </span>
                      ) : null}
                    </div>
                    <p className="mt-1 text-xs leading-5 text-muted-foreground">
                      {alert.description}
                    </p>
                    <p className="mt-1 text-xs text-muted-foreground">
                      {formatDateTime(alert.dataHora)}
                    </p>
                    {alert.resolution ? (
                      <p className="mt-1 text-xs font-medium text-primary">
                        {getAlertDescription(alert)}
                      </p>
                    ) : null}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => onView(alert)}
                  className="min-h-9 self-start rounded-lg px-2 text-sm font-semibold text-primary hover:bg-primary/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:shrink-0 sm:self-center"
                >
                  {alert.transactionId ? "Ver transação" : "Ver detalhes"}
                </button>
              </li>
            );
          })}
        </ul>
      ) : (
        <p className="mt-3 rounded-2xl border border-dashed border-border bg-white p-5 text-sm text-muted-foreground">
          Nenhum alerta registrado.
        </p>
      )}
    </section>
  );
}
