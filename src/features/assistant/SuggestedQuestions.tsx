import { suggestedAssistantQuestions } from "@/mocks/assistantMockResponses";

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
              className="min-h-9 shrink-0 whitespace-nowrap rounded-lg border border-black/15 bg-white px-3 py-1.5 text-left text-xs font-medium text-foreground transition-colors hover:border-primary/40 hover:bg-[#D9EAE6]/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:text-sm"
            >
              {question}
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
