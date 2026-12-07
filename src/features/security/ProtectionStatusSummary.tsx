"use client";

import Link from "next/link";
import { ArrowRight, ShieldCheck } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { usePreferences } from "@/components/preferences/PreferencesProvider";
import { protectionWeekDays } from "@/features/security/protectionScheduleDays";

function getScheduleDays(selectedDays: number[]) {
  return selectedDays
    .map(
      (day) =>
        protectionWeekDays.find(
          (weekDay) => weekDay.value === day,
        )?.label,
    )
    .filter((label): label is string => Boolean(label))
    .join(", ");
}

export function ProtectionStatusSummary() {
  const {
    protectionEnabled,
    pixPauseEnabled,
    protectionSchedule,
  } = usePreferences();
  const scheduleDays = getScheduleDays(protectionSchedule.selectedDays);

  return (
    <section
      aria-labelledby="protection-status-title"
      className="rounded-3xl border border-border bg-white p-5 shadow-sm sm:p-7"
    >
      <div className="flex items-start gap-3">
        <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
          <ShieldCheck aria-hidden="true" className="size-6" />
        </span>
        <div>
          <h2
            id="protection-status-title"
            className="text-lg font-semibold tracking-tight"
          >
            Status da proteção
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Preferências locais da demonstração.
          </p>
        </div>
      </div>

      <dl className="mt-5 divide-y divide-border border-t border-border">
        <div className="flex items-center justify-between gap-4 py-4">
          <dt className="text-sm font-medium">Proteção de Transações</dt>
          <dd
            className={`shrink-0 text-sm font-semibold ${
              protectionEnabled ? "text-emerald-700" : "text-muted-foreground"
            }`}
          >
            {protectionEnabled ? "Ativada" : "Desativada"}
          </dd>
        </div>
        <div className="flex items-center justify-between gap-4 py-4">
          <dt className="text-sm font-medium">Pix com Pausa</dt>
          <dd
            className={`shrink-0 text-sm font-semibold ${
              pixPauseEnabled ? "text-emerald-700" : "text-muted-foreground"
            }`}
          >
            {pixPauseEnabled ? "Ativado" : "Desativado"}
          </dd>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 py-4">
          <dt className="text-sm font-medium">Horário de Proteção</dt>
          <dd
            className={`shrink-0 text-sm font-semibold ${
              protectionSchedule.enabled
                ? "text-emerald-700"
                : "text-muted-foreground"
            }`}
          >
            {protectionSchedule.enabled ? "Ativado" : "Desativado"}
          </dd>
          {protectionSchedule.enabled ? (
            <dd className="w-full text-sm leading-6 text-muted-foreground">
              Dias: {scheduleDays || "Nenhum dia selecionado"} · Horário:{" "}
              {protectionSchedule.startTime}–{protectionSchedule.endTime}
            </dd>
          ) : null}
        </div>
      </dl>

      <Link
        href="/configuracoes"
        className={buttonVariants({
          className: "mt-5 min-h-11 w-full justify-center sm:w-auto",
        })}
      >
        Gerenciar configurações
        <ArrowRight aria-hidden="true" />
      </Link>
    </section>
  );
}
