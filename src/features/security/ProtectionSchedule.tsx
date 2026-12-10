"use client";

import { useState, type FormEvent } from "react";
import { CheckCircle2, Clock3 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  usePreferences,
  type ProtectionSchedulePreference,
} from "@/components/preferences/PreferencesProvider";

export function ProtectionSchedule() {
  const {
    protectionSchedule: schedule,
    setProtectionSchedule,
  } = usePreferences();
  const [showValidation, setShowValidation] = useState(false);
  const [savedMessage, setSavedMessage] = useState("");
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);

  const sameTime = schedule.startTime === schedule.endTime;
  const missingTime = !schedule.startTime || !schedule.endTime;
  const invalidTime = sameTime || missingTime;
  const crossesMidnight = schedule.startTime > schedule.endTime;
  function updateSchedule(
    update: Partial<ProtectionSchedulePreference>,
  ) {
    setProtectionSchedule((current) => ({ ...current, ...update }));
    setHasUnsavedChanges(true);
    setSavedMessage("");
  }

  function saveConfiguration(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setShowValidation(true);

    if (invalidTime) {
      setSavedMessage("");
      return;
    }

    setHasUnsavedChanges(false);
    setShowValidation(false);
    setSavedMessage("Configuração salva.");
  }

  return (
    <section
      aria-labelledby="protection-schedule-title"
      className="rounded-3xl border border-border bg-white p-5 shadow-sm sm:p-7"
    >
      <div className="flex items-start gap-3">
        <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
          <Clock3 aria-hidden="true" className="size-5" />
        </span>
        <div>
          <h2
            id="protection-schedule-title"
            className="text-lg font-semibold tracking-tight"
          >
            Horário de Proteção
          </h2>
          <p className="mt-1 text-sm leading-6 text-muted-foreground">
            Defina o período em que deseja contar com uma proteção adicional
            para suas transações.
          </p>
        </div>
      </div>

      <form className="mt-5" onSubmit={saveConfiguration}>
        <fieldset className="grid min-w-0 gap-5 border-0 p-0 sm:grid-cols-2">
          <legend className="sr-only">Horário de proteção</legend>
          <div className="min-w-0">
            <label
              htmlFor="protection-start-time"
              className="mb-1.5 block text-sm font-medium"
            >
              Horário de início
            </label>
            <input
              id="protection-start-time"
              type="time"
              value={schedule.startTime}
              onChange={(event) =>
                updateSchedule({ startTime: event.target.value })
              }
              className="min-h-11 w-full rounded-xl border border-border bg-white px-3 text-sm outline-none transition focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:bg-surface/60 disabled:text-muted-foreground"
            />
          </div>

          <div className="min-w-0">
            <label
              htmlFor="protection-end-time"
              className="mb-1.5 block text-sm font-medium"
            >
              Horário de término
            </label>
            <input
              id="protection-end-time"
              type="time"
              value={schedule.endTime}
              onChange={(event) =>
                updateSchedule({ endTime: event.target.value })
              }
              className="min-h-11 w-full rounded-xl border border-border bg-white px-3 text-sm outline-none transition focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:bg-surface/60 disabled:text-muted-foreground"
            />
          </div>
        </fieldset>
        {showValidation && invalidTime ? (
          <p className="mt-2 text-xs text-destructive">
            {missingTime
              ? "Informe os horários de início e término."
              : "Os horários de início e término devem ser diferentes."}
          </p>
        ) : null}

        <p className="mt-4 rounded-2xl bg-surface/60 p-3.5 text-xs leading-5 text-muted-foreground">
          Configure o período de proteção adicional. Você pode definir horários que atravessem a meia-noite.
          {crossesMidnight
            ? " O intervalo selecionado atravessa a meia-noite."
            : ""}
        </p>

        <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center">
          <Button
            type="submit"
            disabled={!hasUnsavedChanges && Boolean(savedMessage)}
            className="min-h-11 w-full sm:w-auto"
          >
            Salvar configuração
          </Button>
          {savedMessage ? (
            <p
              role="status"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-emerald-700"
            >
              <CheckCircle2 aria-hidden="true" className="size-4" />
              {savedMessage}
            </p>
          ) : showValidation && !invalidTime ? (
            <p role="status" className="text-sm text-muted-foreground">
              Revise a configuração antes de salvar.
            </p>
          ) : null}
        </div>
      </form>
    </section>
  );
}
