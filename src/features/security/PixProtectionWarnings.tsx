"use client";

import { AlertTriangle } from "lucide-react";
import type { ResourceStatus } from "@/components/accounts/CustomerAccountProvider";
import { formatCurrency, formatDateTime } from "@/features/pix/pixFormatting";
import type { AvisosHorarioState } from "@/hooks/useAvisosHorario";
import type { ContaResponseDTO } from "@/types/conta";

type PixProtectionWarningsProps = {
  account: ContaResponseDTO | null;
  accountStatus: ResourceStatus;
  accountError: string | null;
  state: AvisosHorarioState;
};

function formatRequestDate(value: string | null | undefined) {
  if (!value) {
    return "—";
  }

  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? "Data indisponível"
    : formatDateTime(value);
}

export function PixProtectionWarnings({
  account,
  accountStatus,
  accountError,
  state,
}: PixProtectionWarningsProps) {
  const noAccountMessage =
    accountStatus === "loading"
      ? "Carregando conta..."
      : accountStatus === "missing-id"
        ? "Identifique sua conta para consultar os avisos."
        : accountError ?? "Os dados da conta não estão disponíveis.";

  return (
    <section aria-labelledby="pix-protection-warnings-title">
      <div>
        <h2
          id="pix-protection-warnings-title"
          className="text-lg font-semibold tracking-tight"
        >
          Avisos de horário de proteção
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Este endpoint retorna apenas Pix com aviso de horário; não é uma
          consulta geral de transferências ou verificações pendentes.
        </p>
      </div>

      {accountStatus !== "ready" || !account?.id ? (
        <p
          role={accountStatus === "error" ? "alert" : "status"}
          className="mt-3 rounded-2xl border border-dashed border-border bg-white p-5 text-sm text-muted-foreground"
        >
          {noAccountMessage}
        </p>
      ) :
      state.status === "loading" || state.status === "idle" ? (
        <p role="status" className="mt-3 text-sm text-muted-foreground">
          Carregando avisos...
        </p>
      ) : state.status === "error" ? (
        <div
          role="alert"
          className="mt-3 rounded-2xl border border-destructive/20 bg-white p-5 text-sm"
        >
          <p className="text-destructive">{state.error}</p>
          <button
            type="button"
            onClick={state.retry}
            className="mt-2 min-h-9 rounded-lg px-2 font-semibold text-primary underline underline-offset-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            Tentar novamente
          </button>
        </div>
      ) : state.warnings.length === 0 ? (
        <p className="mt-3 rounded-2xl border border-dashed border-border bg-white p-5 text-sm text-muted-foreground">
          Nenhum Pix com aviso de horário foi retornado pela API.
        </p>
      ) : (
        <ul className="mt-3 space-y-3">
          {state.warnings.map((warning) => (
            <li
              key={warning.id}
              className="rounded-2xl border border-[#d9d08a] bg-white p-5 shadow-sm"
            >
              <div className="flex items-start gap-3">
                <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-[#e8de88]/35 text-[#716715]">
                  <AlertTriangle aria-hidden="true" className="size-5" />
                </span>
                <div className="min-w-0">
                  <h3 className="text-sm font-semibold">
                    Pix solicitado fora do horário de proteção
                  </h3>
                  <dl className="mt-3 grid gap-3 text-sm sm:grid-cols-2">
                    <div>
                      <dt className="text-xs text-muted-foreground">
                        Destinatário
                      </dt>
                      <dd className="mt-1 font-medium">
                        {warning.nomeDestinatario || "—"}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-xs text-muted-foreground">Valor</dt>
                      <dd className="mt-1 font-medium">
                        {typeof warning.valor === "number"
                          ? formatCurrency(warning.valor)
                          : "—"}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-xs text-muted-foreground">
                        Chave Pix
                      </dt>
                      <dd className="mt-1 break-all font-medium">
                        {warning.chavePixMascarada || "—"}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-xs text-muted-foreground">
                        Solicitação
                      </dt>
                      <dd className="mt-1 font-medium">
                        {formatRequestDate(warning.dataHoraSolicitacao)}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-xs text-muted-foreground">Status</dt>
                      <dd className="mt-1 font-medium">
                        {warning.status ?? "—"}
                      </dd>
                    </div>
                  </dl>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
