"use client";

import { useEffect, useRef, useState } from "react";
import { apiUrl } from "@/lib/api";

interface Message {
  from: "bot" | "user";
  text: string;
}

const GREETING: Message = {
  from: "bot",
  text: "Bom dia, leitor! Sobre o que você quer ler hoje? Peça uma editoria (política, economia, tecnologia, esportes…) ou escreva “notícias sobre” qualquer assunto.",
};

const SUGGESTIONS = ["Urgente", "Economia", "Tecnologia", "Esportes", "Notícias sobre clima"];

// Formato das notícias devolvidas pelo backend: "[Fonte] Título - https://..."
const NEWS_LINE = /^\[(.+?)\]\s+(.+?)\s+-\s+(https?:\/\/\S+)$/;

function BotText({ text }: { text: string }) {
  const lines = text.split("\n").filter((line) => line.trim());
  const intro: string[] = [];
  const news: { site: string; title: string; url: string }[] = [];

  for (const line of lines) {
    const match = line.trim().match(NEWS_LINE);
    if (match) news.push({ site: match[1], title: match[2], url: match[3] });
    else intro.push(line);
  }

  return (
    <>
      {intro.join("\n")}
      {news.length > 0 && (
        <ul className="bubble-news">
          {news.map((item) => (
            <li key={item.url}>
              <a href={item.url} target="_blank" rel="noreferrer">{item.title}</a>
              <div className="byline">{item.site}</div>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}

export function ChatDesk() {
  const [messages, setMessages] = useState<Message[]>([GREETING]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const logRef = useRef<HTMLDivElement>(null);

  // Recupera a conversa anterior deste navegador (cookie anônimo do backend)
  useEffect(() => {
    fetch(apiUrl("/history"), { credentials: "include" })
      .then((res) => (res.ok ? res.json() : []))
      .then((rows: { user_message: string; bot_response: string }[]) => {
        if (!Array.isArray(rows) || rows.length === 0) return;
        const past = rows.flatMap<Message>((row) => [
          { from: "user", text: row.user_message },
          { from: "bot", text: row.bot_response },
        ]);
        setMessages([GREETING, ...past]);
      })
      .catch(() => undefined);
  }, []);

  useEffect(() => {
    logRef.current?.scrollTo({ top: logRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, loading]);

  const send = async (raw: string) => {
    const text = raw.trim();
    if (!text || loading) return;

    setMessages((prev) => [...prev, { from: "user", text }]);
    setInput("");
    setLoading(true);

    try {
      const res = await fetch(apiUrl("/chat"), {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: text.slice(0, 200) }),
      });
      if (!res.ok) throw new Error();
      const data = await res.json();
      setMessages((prev) => [...prev, { from: "bot", text: data.response }]);
    } catch {
      setMessages((prev) => [
        ...prev,
        { from: "bot", text: "A linha caiu! Não consegui falar com a redação. Verifique se o backend está rodando na porta 8000." },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const clearHistory = async () => {
    await fetch(apiUrl("/history"), { method: "DELETE", credentials: "include" }).catch(() => undefined);
    setMessages([GREETING]);
  };

  return (
    <section className="chat" aria-label="Chat com o Redator-Chefe">
      <div className="chat-head">
        <div>
          <p className="kicker" style={{ marginBottom: 2 }}>Cartas à redação</p>
          <h3>Pergunte ao Redator-Chefe</h3>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
          <span className="chat-status">Online</span>
          {messages.length > 1 && (
            <button className="link-button byline" onClick={clearHistory}>Limpar</button>
          )}
        </div>
      </div>

      <div className="chat-log" ref={logRef} aria-live="polite">
        {messages.map((msg, i) => (
          <div key={i} className={`bubble ${msg.from === "user" ? "bubble-user" : "bubble-bot"}`}>
            <span className="bubble-who">{msg.from === "user" ? "Você" : "Redator-Chefe"}</span>
            {msg.from === "bot" ? <BotText text={msg.text} /> : msg.text}
          </div>
        ))}
        {loading && (
          <div className="bubble bubble-bot">
            <span className="bubble-who">Redator-Chefe</span>
            <span className="typing" aria-label="Consultando as fontes">
              <span /> <span /> <span />
            </span>
          </div>
        )}
      </div>

      <div className="chat-suggestions">
        {SUGGESTIONS.map((s) => (
          <button key={s} className="chip" onClick={() => send(s)} disabled={loading}>
            {s}
          </button>
        ))}
      </div>

      <form
        className="chat-input"
        onSubmit={(e) => {
          e.preventDefault();
          send(input);
        }}
      >
        <input
          className="input"
          value={input}
          maxLength={200}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ex.: notícias sobre inteligência artificial"
          aria-label="Sua mensagem"
        />
        <button type="submit" className="btn btn-primary" disabled={loading || !input.trim()}>
          {loading ? "Enviando…" : "Enviar telegrama"}
        </button>
      </form>
    </section>
  );
}
