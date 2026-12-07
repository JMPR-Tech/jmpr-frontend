"use client";

import { useState, type FormEvent } from "react";
import { CheckCircle2, Clock3 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SecurityToggle } from "@/features/security/SecurityToggle";
import { securityMockData } from "@/mocks/securityMockData";

const weekDays = [
  { value: 0, label: "Domingo", shortLabel: "Dom" },
  { value: 1, label: "Segunda-feira", shortLabel: "Seg" },
  { value: 2, label: "Terça-feira", shortLabel: "Ter" },
  { value: 3, label: "Quarta-feira", shortLabel: "Qua" },
  { value: 4, label: "Quinta-feira", shortLabel: "Qui" },
  { value: 5, label: "Sexta-feira", shortLabel: "Sex" },
  { value: 6, label: "Sábado", shortLabel: "Sáb" },
];

type ScheduleDraft = {
  enabled: boolean;
  startTime: string;
  endTime: string;
  selectedDays: number[];
};

export function ProtectionSchedule() {
  const [schedule, setSchedule] = useState<ScheduleDraft>(
    securityMockData.schedule,
  );
  const [savedSchedule, setSavedSchedule] = useState<ScheduleDraft>(
    securityMockData.schedule,
  );
  const [showValidation, setShowValidation] = useState(false);
  const [savedMessage, setSavedMessage] = useState("");

  const sameTime = schedule.startTime === schedule.endTime;
  const missingTime = !schedule.startTime || !schedule.endTime;
  const invalidTime = sameTime || missingTime;
  const noDaysSelected = schedule.selectedDays.length === 0;
  const crossesMidnight = schedule.startTime > schedule.endTime;
  const hasUnsavedChanges =
    schedule.enabled !== savedSchedule.enabled ||
    schedule.startTime !== savedSchedule.startTime ||
    schedule.endTime !== savedSchedule.endTime ||
    schedule.selectedDays.length !== savedSchedule.selectedDays.length ||
    schedule.selectedDays.some(
      (day) => !savedSchedule.selectedDays.includes(day),
    );

  function updateSchedule(update: Partial<ScheduleDraft>) {
    setSchedule((current) => ({ ...current, ...update }));
    setSavedMessage("");
  }

  function toggleDay(day: number) {
    const selectedDays = schedule.selectedDays.includes(day)
      ? schedule.selectedDays.filter((selectedDay) => selectedDay !== day)
      : [...schedule.selectedDays, day].sort((first, second) => first - second);

    updateSchedule({ selectedDays });
  }

  function saveConfiguration(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setShowValidation(true);

    if (invalidTime || noDaysSelected) {
      setSavedMessage("");
      return;
    }

    const nextSavedSchedule = {
      ...schedule,
      selectedDays: [...schedule.selectedDays],
    };
    setSavedSchedule(nextSavedSchedule);
    setSchedule(nextSavedSchedule);
    setShowValidation(false);
    setSavedMessage("Configuração salva nesta demonstração.");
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
            Defina os dias e horários em que deseja receber avisos adicionais
            de segurança.
          </p>
        </div>
      </div>

      <form className="mt-5" onSubmit={saveConfiguration}>
        <SecurityToggle
          id="protection-schedule-toggle"
          label="Ativar horário de proteção"
          description="Desativado, os dias e horários ficam guardados, mas não são aplicados."
          checked={schedule.enabled}
          onChange={(enabled) => updateSchedule({ enabled })}
        />

        <fieldset
          disabled={!schedule.enabled}
          className="mt-5 grid min-w-0 gap-5 border-0 p-0 sm:grid-cols-2"
        >
          <legend className="sr-only">Dias e horários de proteção</legend>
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

        <fieldset
          disabled={!schedule.enabled}
          className="mt-5 min-w-0 border-0 p-0"
        >
          <legend className="mb-2 text-sm font-medium">Dias da semana</legend>
          <div className="grid grid-cols-4 gap-2 sm:grid-cols-7">
            {weekDays.map(({ value, label, shortLabel }) => {
              const isSelected = schedule.selectedDays.includes(value);

              return (
                <button
                  key={value}
                  type="button"
                  aria-label={label}
                  aria-pressed={isSelected}
                  onClick={() => toggleDay(value)}
                  className={`min-h-10 rounded-xl border px-2 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50 sm:text-sm ${
                    isSelected
                      ? "border-primary bg-primary/10 text-primary"
                      : "border-border bg-white text-muted-foreground hover:border-primary/40"
                  }`}
                >
                  <span className="sm:hidden">{shortLabel}</span>
                  <span className="hidden sm:inline">{label}</span>
                </button>
              );
            })}
          </div>
          {showValidation && noDaysSelected ? (
            <p className="mt-1.5 text-xs text-destructive">
              Selecione pelo menos um dia da semana.
            </p>
          ) : null}
        </fieldset>

        <p className="mt-4 rounded-2xl bg-surface/60 p-3.5 text-xs leading-5 text-muted-foreground">
          Este horário serve apenas para avisos adicionais: nunca bloqueia um
          Pix de baixo risco. Pix de alto risco continua aguardando verificação
          independentemente dos dias e horários. Nenhuma regra é aplicada à
          tela Pix por esta configuração.
          {schedule.enabled && crossesMidnight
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
          ) : showValidation && !invalidTime && !noDaysSelected ? (
            <p role="status" className="text-sm text-muted-foreground">
              Revise a configuração antes de salvar.
            </p>
          ) : null}
        </div>
      </form>
    </section>
  );
}
