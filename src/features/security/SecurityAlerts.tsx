import {
  CircleCheck,
  CirclePause,
  CircleX,
  Clock3,
  type LucideIcon,
} from "lucide-react";
import { formatCurrency, formatDateTime } from "@/features/pix/pixFormatting";
import type {
  SecurityHistoryItem,
  SecurityHistoryKind,
} from "@/features/security/securityHistory";

type SecurityAlertsProps = {
  items: SecurityHistoryItem[];
  status: "idle" | "loading" | "ready" | "error";
  error: string | null;
  onRetry: () => void;
  onView: (item: SecurityHistoryItem) => void;
};

const alertIcons = {
  PAUSADO: CirclePause,
  AGUARDANDO_CONFIRMACAO: Clock3,
  CONFIRMADO: CircleCheck,
  CANCELADO: CircleX,
} satisfies Record<SecurityHistoryKind, LucideIcon>;

function formatDate(value: string | null) {
  if (!value || Number.isNaN(new Date(value).getTime())) {
    return "—";
  }
  return formatDateTime(value);
}

export function SecurityAlerts({
  items,
  status,
  error,
  onRetry,
  onView,
}: SecurityAlertsProps) {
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
          Pix que geraram alerta: risco alto na análise ou pedido fora do
          horário de proteção.
        </p>
      </div>

      {status === "error" ? (
        <div
          role="alert"
          className="mt-3 rounded-2xl border border-destructive/20 bg-white p-5 text-sm"
        >
          <p className="text-destructive">
            {error ?? "Não foi possível carregar o histórico."}
          </p>
          <button
            type="button"
            onClick={onRetry}
            className="mt-2 min-h-9 rounded-lg px-2 font-semibold text-primary underline underline-offset-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            Tentar novamente
          </button>
        </div>
      ) : null}

      {status === "loading" && items.length === 0 ? (
        <p role="status" className="mt-3 text-sm text-muted-foreground">
          Carregando histórico...
        </p>
      ) : items.length > 0 ? (
        <ul className="mt-3 divide-y divide-border rounded-2xl border border-border bg-white px-4 shadow-sm sm:px-6">
          {items.map((item) => {
            const Icon = alertIcons[item.kind];

            return (
              <li
                key={item.id}
                className="flex flex-col gap-3 py-4 sm:flex-row sm:items-center sm:justify-between sm:gap-5"
              >
                <div className="flex min-w-0 items-start gap-3">
                  <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                    <Icon aria-hidden="true" className="size-5" />
                  </span>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-sm font-semibold">{item.title}</h3>
                      <span
                        className={`rounded-full px-2.5 py-1 text-[11px] font-medium ${
                          item.pending
                            ? "bg-amber-100 text-amber-900"
                            : "bg-emerald-100 text-emerald-800"
                        }`}
                      >
                        {item.pending ? "Pendente" : "Resolvido"}
                      </span>
                    </div>
                    <p className="mt-1 text-xs leading-5 text-muted-foreground">
                      {item.pix.nomeDestinatario
                        ? `Para ${item.pix.nomeDestinatario}`
                        : "Destinatário —"}
                      {typeof item.pix.valor === "number"
                        ? ` · ${formatCurrency(item.pix.valor)}`
                        : ""}
                    </p>
                    <p className="mt-1 text-xs text-muted-foreground">
                      {formatDate(item.dataHora)}
                    </p>
                    <p className="mt-1 text-xs font-medium text-primary">
                      {item.reasons.join(" · ")}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => onView(item)}
                  className="min-h-9 self-start rounded-lg px-2 text-sm font-semibold text-primary hover:bg-primary/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:shrink-0 sm:self-center"
                >
                  Ver detalhes
                </button>
              </li>
            );
          })}
        </ul>
      ) : status !== "error" ? (
        <p className="mt-3 rounded-2xl border border-dashed border-border bg-white p-5 text-sm text-muted-foreground">
          Nenhum alerta registrado. Quando um Pix for pausado pela análise de
          risco ou feito fora do horário de proteção, ele aparece aqui.
        </p>
      ) : null}

      <p className="mt-3 text-xs leading-5 text-muted-foreground">
        Pix de risco alto já resolvidos em outra sessão ainda não aparecem: a
        API guarda o histórico só dos Pix fora do horário de proteção.
      </p>
    </section>
  );
}
