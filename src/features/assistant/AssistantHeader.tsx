export function AssistantHeader() {
  return (
    <header className="flex shrink-0 flex-wrap items-center justify-between gap-3 border-b border-black/10 bg-white px-4 py-4 sm:px-6">
      <div className="flex min-w-0 items-center gap-3">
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

      <span className="ml-auto shrink-0 text-xs font-medium text-primary">
        Disponível
      </span>
    </header>
  );
}
