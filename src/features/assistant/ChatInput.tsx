import { useState, type FormEvent, type KeyboardEvent } from "react";
import { Send } from "lucide-react";
import { Button } from "@/components/ui/button";

type ChatInputProps = {
  onSend: (text: string) => void;
  isProcessing: boolean;
  isDisabled?: boolean;
};

export function ChatInput({
  onSend,
  isProcessing,
  isDisabled = false,
}: ChatInputProps) {
  const [text, setText] = useState("");

  function submitMessage(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const message = text.trim();

    if (!message || isProcessing) {
      return;
    }

    onSend(message);
    setText("");
  }

  function handleKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      event.currentTarget.form?.requestSubmit();
    }
  }

  return (
    <form onSubmit={submitMessage}>
      <div className="flex items-end gap-2">
        <label htmlFor="assistant-question" className="sr-only">
          Digite sua pergunta
        </label>
        <textarea
          id="assistant-question"
          rows={1}
          maxLength={1000}
          value={text}
          onChange={(event) => setText(event.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Digite sua pergunta"
          aria-describedby="assistant-input-hint"
          className="max-h-32 min-h-11 min-w-0 flex-1 resize-none overflow-y-auto rounded-xl border border-border bg-white px-3.5 py-3 text-sm leading-5 outline-none transition focus-visible:ring-2 focus-visible:ring-ring"
        />
        <Button
          type="submit"
          aria-label="Enviar pergunta"
          disabled={!text.trim() || isProcessing || isDisabled}
          className="size-11 shrink-0 rounded-xl"
        >
          <Send aria-hidden="true" className="size-5" />
        </Button>
      </div>
      <p
        id="assistant-input-hint"
        className="mt-2 text-center text-[11px] text-muted-foreground"
      >
        Até 1000 caracteres · Enter para enviar · Shift + Enter para quebrar a
        linha
      </p>
    </form>
  );
}
