"use client";

import { useState } from "react";
import { BadgeCheck, CirclePause, Eye, ShieldCheck } from "lucide-react";
import { SecurityToggle } from "@/features/security/SecurityToggle";
import { useSecuritySettings } from "@/components/accounts/SecuritySettingsProvider";
import { getApiErrorMessage } from "@/lib/api";

const pauseSteps = [
  {
    icon: Eye,
    title: "Analisamos cada Pix",
    description:
      "Destinatário, valor e contexto são considerados na análise.",
  },
  {
    icon: CirclePause,
    title: "Pausamos se houver alto risco",
    description:
      "Com o Modo de proteção ativo, a transferência aguarda verificação antes da confirmação.",
  },
  {
    icon: BadgeCheck,
    title: "Você decide",
    description:
      "Confira os dados e decida se deseja aprovar a verificação ou cancelar o Pix.",
  },
];

export function ProtectionSettings() {
  const {
    status,
    error: loadError,
    modoProtecaoAtivo,
    saveSecuritySettings,
  } = useSecuritySettings();
  const [isSaving, setIsSaving] = useState(false);
  const [saveError, setSaveError] = useState("");

  async function changeProtectionMode(checked: boolean) {
    if (isSaving || status !== "ready") {
      return;
    }

    setIsSaving(true);
    setSaveError("");
    try {
      await saveSecuritySettings({ modoProtecaoAtivo: checked });
    } catch (error: unknown) {
      setSaveError(getApiErrorMessage(error));
    } finally {
      setIsSaving(false);
    }
  }

  const statusMessage =
    status === "loading"
      ? "Carregando configuração da conta..."
      : status === "unavailable"
        ? "Entre na sua conta para configurar a proteção."
        : isSaving
          ? "Salvando..."
          : "";
  const errorMessage = saveError || (status === "error" ? loadError : "");

  return (
    <div className="space-y-5">
      <section
        aria-labelledby="protection-mode-title"
        className="rounded-3xl border border-border bg-white p-5 shadow-sm sm:p-7"
      >
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex min-w-0 items-start gap-3">
            <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <ShieldCheck aria-hidden="true" className="size-6" />
            </span>
            <div className="min-w-0">
              <h2
                id="protection-mode-title"
                className="text-lg font-semibold tracking-tight"
              >
                Modo de proteção
              </h2>
              <p className="mt-1 text-sm leading-6 text-muted-foreground">
                {modoProtecaoAtivo
                  ? "Análise de risco sempre ativa."
                  : "Ative o modo de proteção para adicionar uma camada extra de segurança às suas transações."}
              </p>
              <p className="mt-2 text-xs font-medium text-primary">
                {modoProtecaoAtivo
                  ? "Ativo"
                  : "Desativado"}
              </p>
              {statusMessage ? (
                <p role="status" className="mt-2 text-xs text-muted-foreground">
                  {statusMessage}
                </p>
              ) : null}
              {errorMessage ? (
                <p role="alert" className="mt-2 text-xs text-destructive">
                  {errorMessage}
                </p>
              ) : null}
            </div>
          </div>
          <div className="sm:min-w-64">
            <SecurityToggle
              id="protection-mode-toggle"
              label="Modo de proteção"
              description="Personalize o controle de segurança"
              checked={modoProtecaoAtivo}
              onChange={(checked) => void changeProtectionMode(checked)}
            />
          </div>
        </div>
      </section>

      <section
        aria-labelledby="pix-pause-title"
        className="rounded-3xl border border-[#d9d08a] bg-[#e8de88]/20 p-5 shadow-sm sm:p-7"
      >
        <div className="flex items-start gap-3">
          <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-white/80 text-[#716715]">
            <CirclePause aria-hidden="true" className="size-6" />
          </span>
          <div className="min-w-0">
            <h2
              id="pix-pause-title"
              className="text-lg font-semibold tracking-tight"
            >
              Pix com Pausa
            </h2>
            <p className="mt-1 max-w-2xl text-sm leading-6 text-muted-foreground">
              Quando uma operação apresenta alto risco, ela aguarda verificação
              antes da confirmação final. O Pix com Pausa é um recurso do
              sistema associado ao Modo de proteção, não uma configuração
              independente.
            </p>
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
      </section>
    </div>
  );
}
