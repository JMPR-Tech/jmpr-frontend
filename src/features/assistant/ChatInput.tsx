"use client";

import { useState, type KeyboardEvent } from "react";
import { Send } from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/components/ui/button";
import { assistantMessageSchema, type AssistantMessageValues } from "@/features/assistant/schemas/assistant-schemas";

type ChatInputProps = {
  onSend: (text: string) => void;
  isProcessing: boolean;
};

export function ChatInput({ onSend, isProcessing }: ChatInputProps) {
  const [text, setText] = useState("");
  const { register, handleSubmit, reset, setValue, formState: { errors } } = useForm<AssistantMessageValues>({
    resolver: zodResolver(assistantMessageSchema),
    mode: "onSubmit",
  });
  function submitMessage({ message }: AssistantMessageValues) {
    if (isProcessing) return;
    onSend(message);
    reset();
    setText("");
  }

  function handleKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      event.currentTarget.form?.requestSubmit();
    }
  }

  return (
    <form onSubmit={handleSubmit(submitMessage)} noValidate>
      <div className="flex items-end gap-2">
        <label htmlFor="assistant-question" className="sr-only">
          Digite sua pergunta
        </label>
        <textarea
          id="assistant-question"
          rows={1}
          {...register("message")}
          value={text}
          onChange={(event) => {
            setText(event.target.value);
            setValue("message", event.target.value, { shouldValidate: false });
          }}
          onKeyDown={handleKeyDown}
          placeholder="Digite sua pergunta"
          aria-invalid={Boolean(errors.message)}
          aria-describedby={errors.message ? "assistant-input-error assistant-input-hint" : "assistant-input-hint"}
          className="max-h-32 min-h-11 min-w-0 flex-1 resize-none overflow-y-auto rounded-lg border border-black/15 bg-white px-3.5 py-3 text-sm leading-5 outline-none transition focus-visible:ring-2 focus-visible:ring-ring"
        />
        <Button
          type="submit"
          aria-label="Enviar pergunta"
          disabled={!text.trim() || isProcessing}
          className="size-11 shrink-0 rounded-xl"
        >
          <Send aria-hidden="true" className="size-5" />
        </Button>
      </div>
      {errors.message ? (
        <p id="assistant-input-error" role="alert" className="mt-1.5 text-xs text-destructive">
          {errors.message.message}
        </p>
      ) : null}
      <p
        id="assistant-input-hint"
        className="mt-2 text-center text-[11px] text-muted-foreground"
      >
        Enter para enviar · Shift + Enter para quebrar a linha
      </p>
    </form>
  );
}
