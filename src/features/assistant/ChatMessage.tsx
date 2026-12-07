import { Bot } from "lucide-react";

export type Message = {
  id: string;
  sender: "assistant" | "user";
  text: string;
};

type ChatMessageProps = {
  message?: Message;
  isProcessing?: boolean;
  hideBalances?: boolean;
};

export function ChatMessage({
  message,
  isProcessing = false,
  hideBalances = false,
}: ChatMessageProps) {
  const isUser = message?.sender === "user";

  if (isProcessing) {
    return (
      <li
        role="status"
        className="flex min-w-0 items-end gap-2.5"
        aria-label="Preparando resposta demonstrativa"
      >
        <span className="flex size-8 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
          <Bot aria-hidden="true" className="size-4" />
        </span>
        <div className="rounded-2xl rounded-bl-md bg-surface/70 px-4 py-3 text-sm text-muted-foreground">
          Preparando resposta demonstrativa...
        </div>
      </li>
    );
  }

  if (!message) {
    return null;
  }

  const messageText =
    hideBalances && message.sender === "assistant"
      ? message.text.replace(/R\$\s*[\d.]+,\d{2}/g, "••••••")
      : message.text;

  return (
    <li
      className={`flex min-w-0 ${
        isUser ? "justify-end" : "items-end gap-2.5"
      }`}
    >
      {!isUser ? (
        <span className="flex size-8 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
          <Bot aria-hidden="true" className="size-4" />
        </span>
      ) : null}
      <div
        className={`break-words rounded-2xl px-4 py-3 ${
          isUser
            ? "max-w-[88%] rounded-br-md bg-primary text-primary-foreground"
            : "max-w-[calc(100%-2.625rem)] rounded-bl-md bg-surface/70 text-foreground"
        }`}
      >
        {!isUser ? (
          <p className="mb-1 text-xs font-semibold text-primary">
            Assistente Jumper Guard
          </p>
        ) : null}
        <p className="whitespace-pre-wrap text-sm leading-6">{messageText}</p>
      </div>
    </li>
  );
}
