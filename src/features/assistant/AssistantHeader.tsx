import { ShieldCheck } from "lucide-react";

export function AssistantHeader() {
  return (
    <header className="flex shrink-0 flex-wrap items-center justify-between gap-3 border-b border-border bg-white px-4 py-4 sm:px-6">
      <div className="flex min-w-0 items-center gap-3">
        <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-primary/10 text-primary">
          <ShieldCheck aria-hidden="true" className="size-6" />
        </span>
        <div className="min-w-0">
          <h1
            id="assistant-title"
            className="truncate text-sm font-semibold tracking-tight sm:text-base"
          >
            Assistente Jumper Guard
          </h1>
          <p className="mt-0.5 break-words text-xs text-muted-foreground">
            Respostas demonstrativas
          </p>
        </div>
      </div>

      <span className="ml-auto inline-flex shrink-0 items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-800">
        <span
          aria-hidden="true"
          className="size-1.5 rounded-full bg-emerald-600"
        />
        Disponível
      </span>
    </header>
  );
}
