const steps = ["Dados", "Análise", "Confirmação", "Status"];

export function PixProgress({ currentStep }: { currentStep: number }) {
  return (
    <nav aria-label="Etapas da transferência" className="mb-6">
      <ol className="grid grid-cols-4">
        {steps.map((step, index) => {
          const isComplete = index < currentStep;
          const isCurrent = index === currentStep;

          return (
            <li
              key={step}
              aria-current={isCurrent ? "step" : undefined}
              className="relative flex min-w-0 flex-col items-center text-center"
            >
              {index > 0 ? (
                <span
                  aria-hidden="true"
                  className={`absolute right-1/2 top-4 h-0.5 w-full ${
                    isComplete ? "bg-primary" : "bg-border"
                  }`}
                />
              ) : null}
              <span
                className={`relative z-10 flex size-8 items-center justify-center rounded-full border text-xs font-semibold ${
                  isCurrent
                    ? "border-primary bg-primary text-primary-foreground"
                    : isComplete
                      ? "border-primary bg-primary/10 text-primary"
                      : "border-border bg-white text-muted-foreground"
                }`}
              >
                {index + 1}
              </span>
              <span
                className={`mt-2 w-full min-w-0 break-words px-1 text-[9px] leading-3 tracking-tight sm:text-sm sm:leading-normal ${
                  isCurrent || isComplete
                    ? "font-semibold text-foreground"
                    : "text-muted-foreground"
                }`}
              >
                {step}
              </span>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
