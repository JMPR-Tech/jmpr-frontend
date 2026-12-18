// Só perguntas que o assistente responde bem com as regras do prompt, sem dados da conta.
const suggestedAssistantQuestions = [
  "O que é a Pausa Preventiva?",
  "A Pausa Preventiva vale para Pix recebido?",
  "Como reconhecer um golpe no Pix?",
  "Um parente pediu dinheiro por um número novo. E agora?",
];

type SuggestedQuestionsProps = {
  onSelect: (question: string) => void;
};

export function SuggestedQuestions({ onSelect }: SuggestedQuestionsProps) {
  return (
    <div className="mb-3">
      <p className="mb-2 text-xs font-medium text-muted-foreground">
        Perguntas sugeridas
      </p>
      <ul className="flex max-w-full gap-2 overflow-x-auto overscroll-x-contain pb-1 sm:flex-wrap sm:overflow-x-visible">
        {suggestedAssistantQuestions.map((question) => (
          <li key={question}>
            <button
              type="button"
              onClick={() => onSelect(question)}
              className="min-h-9 shrink-0 whitespace-nowrap rounded-full border border-border bg-white px-3 py-1.5 text-left text-xs font-medium text-foreground transition-colors hover:border-primary/40 hover:bg-primary/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:text-sm"
            >
              {question}
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
