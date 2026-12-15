"use client";

import { useEffect, useRef, useState } from "react";
import { ApiError, getApiErrorMessage } from "@/lib/api";
import { getCurrentClientId } from "@/lib/currentClient";
import {
  buscarConversa,
  enviarMensagem,
  listarConversas,
} from "@/services/assistenteService";
import type { Conversa, Mensagem } from "@/types/assistente";
import { AssistantHeader } from "@/features/assistant/AssistantHeader";
import { ChatInput } from "@/features/assistant/ChatInput";
import { ChatMessage, type Message } from "@/features/assistant/ChatMessage";
import { SuggestedQuestions } from "@/features/assistant/SuggestedQuestions";
import { usePreferences } from "@/components/preferences/PreferencesProvider";
import { useCustomerAccount } from "@/components/accounts/CustomerAccountProvider";

function toChatMessages(mensagens: Mensagem[]): Message[] {
  return mensagens.map((mensagem) => ({
    id: mensagem.id,
    sender: mensagem.tipo === "CLIENTE" ? "user" : "assistant",
    text: mensagem.conteudo,
  }));
}

// O backend só mostra as conversas do próprio cliente, então toda chamada leva o id da sessão.
function requireClientId() {
  const clientId = getCurrentClientId();
  if (!clientId) {
    throw new ApiError("Entre na sua conta para usar o assistente.", 401);
  }
  return clientId;
}

function getConversationLabel(conversa: Conversa) {
  if (conversa.dataAtualizacao) {
    return `Conversa · ${new Intl.DateTimeFormat("pt-BR", {
      dateStyle: "short",
      timeStyle: "short",
    }).format(new Date(conversa.dataAtualizacao))}`;
  }

  return `Conversa ${conversa.id.slice(0, 8)}`;
}

export function AssistantChat() {
  const { hideBalances } = usePreferences();
  // O id pode chegar depois da montagem (sessão confirmada pelo /me).
  const { clientId } = useCustomerAccount();
  const [messages, setMessages] = useState<Message[]>([]);
  const [conversations, setConversations] = useState<Conversa[]>([]);
  const [selectedConversationId, setSelectedConversationId] = useState("");
  const [historyStatus, setHistoryStatus] = useState<
    "loading" | "ready" | "error"
  >("loading");
  const [conversationStatus, setConversationStatus] = useState<
    "loading" | "ready" | "not-found" | "error"
  >("loading");
  const [historyError, setHistoryError] = useState<string | null>(null);
  const [conversationError, setConversationError] = useState<string | null>(
    null,
  );
  const [chatError, setChatError] = useState<string | null>(null);
  const [isSending, setIsSending] = useState(false);
  const sendingRef = useRef(false);
  const selectionRequestRef = useRef(0);
  const conversationRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let active = true;
    if (!clientId) {
      return () => {
        active = false;
      };
    }

    async function loadHistory() {
      try {
        const history = await listarConversas(requireClientId());
        if (!active) {
          return;
        }

        setConversations(history);
        setHistoryStatus("ready");
        setHistoryError(null);
        const mostRecent = [...history].sort(
          (first, second) =>
            new Date(second.dataAtualizacao ?? second.dataCriacao ?? 0).getTime() -
            new Date(first.dataAtualizacao ?? first.dataCriacao ?? 0).getTime(),
        )[0];

        if (!mostRecent) {
          setConversationStatus("ready");
          return;
        }

        const requestId = ++selectionRequestRef.current;
        setSelectedConversationId(mostRecent.id);
        setConversationStatus("loading");
        try {
          const conversation = await buscarConversa(
            mostRecent.id,
            requireClientId(),
          );
          if (active && requestId === selectionRequestRef.current) {
            setMessages(toChatMessages(conversation.mensagens));
            setConversationStatus("ready");
          }
        } catch (error: unknown) {
          if (active && requestId === selectionRequestRef.current) {
            setMessages([]);
            setConversationStatus(
              error instanceof ApiError && error.status === 404
                ? "not-found"
                : "error",
            );
            setConversationError(getApiErrorMessage(error));
          }
        }
      } catch (error: unknown) {
        if (active) {
          setConversations([]);
          setHistoryStatus("error");
          setHistoryError(getApiErrorMessage(error));
          setConversationStatus("ready");
        }
      }
    }

    void loadHistory();
    return () => {
      active = false;
      selectionRequestRef.current += 1;
    };
  }, [clientId]);

  useEffect(() => {
    const conversation = conversationRef.current;
    conversation?.scrollTo({
      top: conversation.scrollHeight,
      behavior: "smooth",
    });
  }, [messages, isSending]);

  async function refreshHistory() {
    try {
      const history = await listarConversas(requireClientId());
      setConversations(history);
      setHistoryStatus("ready");
      setHistoryError(null);
    } catch (error: unknown) {
      setConversations([]);
      setHistoryStatus("error");
      setHistoryError(getApiErrorMessage(error));
    }
  }

  async function selectConversation(id: string) {
    const requestId = ++selectionRequestRef.current;
    setSelectedConversationId(id);
    setChatError(null);
    setConversationError(null);

    if (!id) {
      setMessages([]);
      setConversationStatus("ready");
      return;
    }

    setMessages([]);
    setConversationStatus("loading");
    try {
      const conversation = await buscarConversa(id, requireClientId());
      if (requestId === selectionRequestRef.current) {
        setMessages(toChatMessages(conversation.mensagens));
        setConversationStatus("ready");
      }
    } catch (error: unknown) {
      if (requestId === selectionRequestRef.current) {
        setConversationStatus(
          error instanceof ApiError && error.status === 404
            ? "not-found"
            : "error",
        );
        setConversationError(getApiErrorMessage(error));
      }
    }
  }

  async function sendMessage(text: string) {
    const question = text.trim();
    if (
      !question ||
      question.length > 1000 ||
      sendingRef.current ||
      conversationStatus === "loading"
    ) {
      return;
    }

    sendingRef.current = true;
    setIsSending(true);
    setChatError(null);
    setMessages((currentMessages) => [
      ...currentMessages,
      {
        id: `local-${Date.now()}`,
        sender: "user",
        text: question,
      },
    ]);

    try {
      const response = await enviarMensagem({
        clienteId: requireClientId(),
        conversaId: selectedConversationId || undefined,
        mensagem: question,
      });
      setSelectedConversationId(response.conversaId);
      setMessages((currentMessages) => [
        ...currentMessages,
        {
          id: response.mensagemId,
          sender: "assistant",
          text: response.resposta,
        },
      ]);
      setConversationStatus("ready");
      void refreshHistory();
    } catch (error: unknown) {
      setChatError(getApiErrorMessage(error));
    } finally {
      sendingRef.current = false;
      setIsSending(false);
    }
  }

  const inputDisabled =
    isSending || conversationStatus === "loading" || historyStatus === "loading";

  return (
    <section
      aria-label="Conversa com o assistente Jumper Guard"
      className="flex h-[calc(100svh-14rem)] min-h-[360px] max-h-[760px] flex-col overflow-hidden rounded-3xl border border-border bg-white shadow-sm"
    >
      <AssistantHeader />

      <div className="shrink-0 border-b border-border px-4 py-3 sm:px-6">
        <label
          htmlFor="assistant-conversation"
          className="mb-1.5 block text-xs font-semibold text-muted-foreground"
        >
          Histórico de conversas
        </label>
        <select
          id="assistant-conversation"
          value={selectedConversationId}
          disabled={historyStatus === "loading" || isSending}
          onChange={(event) => void selectConversation(event.target.value)}
          className="min-h-10 w-full rounded-xl border border-border bg-white px-3 text-sm text-foreground outline-none transition focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-60"
        >
          <option value="">Nova conversa</option>
          {conversations.map((conversation) => (
            <option key={conversation.id} value={conversation.id}>
              {getConversationLabel(conversation)}
            </option>
          ))}
        </select>
        {historyStatus === "loading" ? (
          <p role="status" className="mt-1 text-xs text-muted-foreground">
            Carregando histórico...
          </p>
        ) : null}
        {historyError ? (
          <p role="alert" className="mt-1 text-xs text-destructive">
            Não foi possível atualizar o histórico: {historyError}
          </p>
        ) : null}
      </div>

      <div
        ref={conversationRef}
        role="log"
        aria-label="Mensagens da conversa"
        aria-live="polite"
        aria-relevant="additions"
        className="min-h-0 flex-1 overflow-x-hidden overflow-y-auto overscroll-contain px-4 py-5 sm:px-6 sm:py-6"
      >
        {conversationStatus === "loading" ? (
          <p role="status" className="text-sm text-muted-foreground">
            Carregando conversa...
          </p>
        ) : null}
        {conversationStatus === "not-found" ? (
          <p role="alert" className="text-sm text-destructive">
            Conversa não encontrada. Selecione outra conversa ou inicie uma
            nova.
          </p>
        ) : null}
        {conversationStatus === "error" ? (
          <p role="alert" className="text-sm text-destructive">
            Não foi possível recuperar esta conversa: {conversationError}
          </p>
        ) : null}
        {messages.length === 0 && conversationStatus === "ready" ? (
          <p className="text-sm text-muted-foreground">
            Inicie uma conversa ou selecione uma conversa do histórico.
          </p>
        ) : null}
        <ol className="min-w-0 space-y-5">
          {messages.map((message) => (
            <ChatMessage
              key={message.id}
              message={message}
              hideBalances={hideBalances}
            />
          ))}
          {isSending ? <ChatMessage isProcessing /> : null}
        </ol>
      </div>

      <footer className="shrink-0 border-t border-border bg-white p-3 sm:p-5">
        {messages.length === 0 && conversationStatus === "ready" ? (
          <SuggestedQuestions
            onSelect={(question) => void sendMessage(question)}
          />
        ) : null}
        {chatError ? (
          <p role="alert" className="mb-3 text-sm text-destructive">
            Não foi possível obter uma resposta do assistente: {chatError}
          </p>
        ) : null}
        <ChatInput
          onSend={(question) => void sendMessage(question)}
          isProcessing={isSending}
          isDisabled={inputDisabled}
        />
      </footer>
    </section>
  );
}
