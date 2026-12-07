"use client";

import { useEffect, useRef, useState } from "react";
import type { Movimentacao } from "@/mocks/statementMockData";
import { getAssistantMockResponse } from "@/mocks/assistantMockResponses";
import { AssistantHeader } from "@/features/assistant/AssistantHeader";
import { ChatInput } from "@/features/assistant/ChatInput";
import { ChatMessage, type Message } from "@/features/assistant/ChatMessage";
import { SuggestedQuestions } from "@/features/assistant/SuggestedQuestions";
import { usePreferences } from "@/components/preferences/PreferencesProvider";

const initialMessage: Message = {
  id: "assistant-welcome",
  sender: "assistant",
  text: "Olá! Sou o assistente do Jumper Guard. Posso explicar suas movimentações, tirar dúvidas financeiras e ajudar com alertas de segurança. Como posso ajudar?",
};

type AssistantChatProps = {
  transactions: Movimentacao[];
};

export function AssistantChat({ transactions }: AssistantChatProps) {
  const { hideBalances } = usePreferences();
  const [messages, setMessages] = useState<Message[]>([initialMessage]);
  const [pendingResponse, setPendingResponse] = useState<string | null>(null);
  const conversationRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (pendingResponse === null) {
      return;
    }

    const timeout = window.setTimeout(() => {
      setMessages((currentMessages) => [
        ...currentMessages,
        {
          id: `assistant-${Date.now()}`,
          sender: "assistant",
          text: pendingResponse,
        },
      ]);
      setPendingResponse(null);
    }, 500);

    return () => window.clearTimeout(timeout);
  }, [pendingResponse]);

  useEffect(() => {
    const conversation = conversationRef.current;
    conversation?.scrollTo({
      top: conversation.scrollHeight,
      behavior: "smooth",
    });
  }, [messages, pendingResponse]);

  function sendMessage(text: string) {
    const question = text.trim();

    if (!question || pendingResponse !== null) {
      return;
    }

    setMessages((currentMessages) => [
      ...currentMessages,
      {
        id: `user-${Date.now()}`,
        sender: "user",
        text: question,
      },
    ]);
    setPendingResponse(getAssistantMockResponse(question, transactions));
  }

  return (
    <section
      aria-label="Conversa com o assistente Jumper Guard"
      className="flex h-[calc(100svh-14rem)] min-h-[360px] max-h-[760px] flex-col overflow-hidden rounded-3xl border border-border bg-white shadow-sm"
    >
      <AssistantHeader />

      <div
        ref={conversationRef}
        role="log"
        aria-label="Mensagens da conversa"
        aria-live="polite"
        aria-relevant="additions"
        className="min-h-0 flex-1 overflow-x-hidden overflow-y-auto overscroll-contain px-4 py-5 sm:px-6 sm:py-6"
      >
        <ol className="min-w-0 space-y-5">
          {messages.map((message) => (
            <ChatMessage
              key={message.id}
              message={message}
              hideBalances={hideBalances}
            />
          ))}
          {pendingResponse !== null ? <ChatMessage isProcessing /> : null}
        </ol>
      </div>

      <footer className="shrink-0 border-t border-border bg-white p-3 sm:p-5">
        {messages.length === 1 && pendingResponse === null ? (
          <SuggestedQuestions onSelect={sendMessage} />
        ) : null}
        <ChatInput onSend={sendMessage} isProcessing={pendingResponse !== null} />
      </footer>
    </section>
  );
}
