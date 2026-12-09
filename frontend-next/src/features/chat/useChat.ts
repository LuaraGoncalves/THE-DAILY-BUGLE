"use client";

import { useEffect, useState } from "react";
import { chatApi } from "@/lib/api";

export interface ChatMessage {
  from: "bot" | "user";
  text: string;
}

const GREETING: ChatMessage = {
  from: "bot",
  text: "Bom dia, leitor! Sobre o que você quer ler hoje? Peça uma editoria (política, economia, tecnologia, esportes…) ou escreva “notícias sobre” qualquer assunto.",
};

const OFFLINE_REPLY =
  "A linha caiu! Não consegui falar com a redação. Verifique se o backend está rodando na porta 8000.";

export const MAX_MESSAGE_LENGTH = 200;

/** Estado da conversa: histórico salvo no servidor, envio de mensagens e limpeza. */
export function useChat() {
  const [messages, setMessages] = useState<ChatMessage[]>([GREETING]);
  const [sending, setSending] = useState(false);

  // Recupera a conversa anterior deste navegador (cookie anônimo do backend)
  useEffect(() => {
    chatApi
      .history()
      .then((rows) => {
        if (rows.length === 0) return;
        const past = rows.flatMap<ChatMessage>((row) => [
          { from: "user", text: row.user_message },
          { from: "bot", text: row.bot_response },
        ]);
        setMessages([GREETING, ...past]);
      })
      .catch(() => undefined);
  }, []);

  const send = async (raw: string) => {
    const text = raw.trim().slice(0, MAX_MESSAGE_LENGTH);
    if (!text || sending) return;

    setMessages((prev) => [...prev, { from: "user", text }]);
    setSending(true);
    try {
      const { response } = await chatApi.send(text);
      setMessages((prev) => [...prev, { from: "bot", text: response }]);
    } catch {
      setMessages((prev) => [...prev, { from: "bot", text: OFFLINE_REPLY }]);
    } finally {
      setSending(false);
    }
  };

  const clear = async () => {
    await chatApi.clear().catch(() => undefined);
    setMessages([GREETING]);
  };

  return { messages, sending, send, clear, hasHistory: messages.length > 1 };
}
