const steps = ["Dados", "Resumo", "Análise", "Status"];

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
              className="relative flex flex-col items-center text-center"
            >
              {index > 0 ? (
                <span
                  aria-hidden="true"
                  className={`absolute right-1/2 top-4 h-0.5 w-full ${
                    isComplete ? "bg-primary" : "bg-black/10"
                  }`}
                />
              ) : null}
              <span
                className={`relative z-10 flex size-8 items-center justify-center rounded-full border text-xs font-semibold ${
                  isCurrent
                    ? "border-primary bg-primary text-white"
                    : isComplete
                      ? "border-primary bg-primary/10 text-primary"
                      : "border-black/15 bg-white text-muted-foreground"
                }`}
              >
                {index + 1}
              </span>
              <span
                className={`mt-2 text-xs sm:text-sm ${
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
