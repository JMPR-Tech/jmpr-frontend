"use client";

import {
  BadgeCheck,
  CirclePause,
  Eye,
  ShieldCheck,
} from "lucide-react";
import { SecurityToggle } from "@/features/security/SecurityToggle";
import { usePreferences } from "@/components/preferences/PreferencesProvider";

const pauseSteps = [
  {
    icon: Eye,
    title: "Analisamos cada Pix",
    description:
      "Destinatário, valor e contexto são considerados na análise demonstrativa.",
  },
  {
    icon: CirclePause,
    title: "Pausamos se houver alto risco",
    description:
      "Com Pix com Pausa ativo, a transferência aguarda verificação e o valor não sai da conta.",
  },
  {
    icon: BadgeCheck,
    title: "Você decide",
    description:
      "Analise o motivo do alerta e decida cancelar ou prosseguir para confirmação.",
  },
];

export function ProtectionSettings() {
  const {
    protectionEnabled,
    setProtectionEnabled,
    pixPauseEnabled,
    setPixPauseEnabled,
  } = usePreferences();

  return (
    <div className="space-y-5">
      <section
        aria-labelledby="transaction-protection-title"
        className="rounded-3xl border border-border bg-white p-5 shadow-sm sm:p-7"
      >
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex min-w-0 items-start gap-3">
            <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <ShieldCheck aria-hidden="true" className="size-6" />
            </span>
            <div className="min-w-0">
              <h2
                id="transaction-protection-title"
                className="text-lg font-semibold tracking-tight"
              >
                Proteção de Transações
              </h2>
              <p className="mt-1 text-sm text-muted-foreground">
                Análise inteligente de risco demonstrativa.
              </p>
              <p className="mt-2 text-xs font-medium text-primary">
                {protectionEnabled
                  ? "Ativa nesta demonstração"
                  : "Desativada nesta demonstração"}
              </p>
            </div>
          </div>
          <div className="sm:min-w-64">
            <SecurityToggle
              id="transaction-protection-toggle"
              label="Proteção de Transações"
              description="Controle local, sem serviço conectado."
              checked={protectionEnabled}
              onChange={setProtectionEnabled}
            />
          </div>
        </div>
      </section>

      <section
        aria-labelledby="pix-pause-title"
        className="rounded-3xl border border-[#d9d08a] bg-[#e8de88]/20 p-5 shadow-sm sm:p-7"
      >
        <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
          <div className="flex min-w-0 items-start gap-3">
            <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-white/80 text-[#716715]">
              <CirclePause aria-hidden="true" className="size-6" />
            </span>
            <div>
              <h2
                id="pix-pause-title"
                className="text-lg font-semibold tracking-tight"
              >
                Pix com Pausa
              </h2>
              <p className="mt-1 max-w-2xl text-sm leading-6 text-muted-foreground">
                {pixPauseEnabled
                  ? "Quando uma transação apresenta alto risco, ela aguarda sua verificação antes de ser concluída."
                  : "Pix com Pausa está desativado; a demonstração não aplica espera adicional a transferências de alto risco."}
              </p>
              <p className="mt-2 text-xs font-medium text-[#716715]">
                {pixPauseEnabled
                  ? "Ativo nesta demonstração"
                  : "Desativado nesta demonstração"}
              </p>
            </div>
          </div>
          <div className="sm:min-w-64">
            <SecurityToggle
              id="pix-pause-toggle"
              label="Pix com Pausa"
              description="Independente da Proteção de Transações."
              checked={pixPauseEnabled}
              onChange={setPixPauseEnabled}
            />
          </div>
        </div>

        <ul className="mt-5 grid gap-3 md:grid-cols-3">
          {pauseSteps.map(({ icon: Icon, title, description }, index) => (
            <li
              key={title}
              className="rounded-2xl border border-[#d9d08a]/70 bg-white/85 p-4"
            >
              <div className="flex items-center gap-2.5">
                <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-[#e8de88]/30 text-[#716715]">
                  <Icon aria-hidden="true" className="size-4.5" />
                </span>
                <span className="text-[11px] font-semibold uppercase tracking-wide text-[#716715]">
                  Etapa {index + 1}
                </span>
              </div>
              <h3 className="mt-3 text-sm font-semibold">{title}</h3>
              <p className="mt-1.5 text-xs leading-5 text-muted-foreground">
                {description}
              </p>
            </li>
          ))}
        </ul>

        <p className="mt-4 text-xs leading-5 text-muted-foreground">
          Recurso ilustrativo, sem análise real de fraude ou conexão com o
          backend. Nenhum saldo é movimentado nesta tela.
        </p>
      </section>
    </div>
  );
}
