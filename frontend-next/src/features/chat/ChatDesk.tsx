"use client";

import { useEffect, useRef, useState } from "react";
import { parseReply } from "./parseReply";
import { MAX_MESSAGE_LENGTH, useChat, type ChatMessage } from "./useChat";

const SUGGESTIONS = ["Urgente", "Economia", "Tecnologia", "Esportes", "Notícias sobre clima"];

function BotReply({ text }: { text: string }) {
  const { text: intro, news } = parseReply(text);
  return (
    <>
      {intro}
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

function Bubble({ message }: { message: ChatMessage }) {
  const fromUser = message.from === "user";
  return (
    <div className={`bubble ${fromUser ? "bubble-user" : "bubble-bot"}`}>
      <span className="bubble-who">{fromUser ? "Você" : "Redator-Chefe"}</span>
      {fromUser ? message.text : <BotReply text={message.text} />}
    </div>
  );
}

/** "Cartas à redação": chat com o Redator-Chefe. */
export function ChatDesk() {
  const { messages, sending, send, clear, hasHistory } = useChat();
  const [input, setInput] = useState("");
  const logRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    logRef.current?.scrollTo({ top: logRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, sending]);

  const submit = (text: string) => {
    send(text);
    setInput("");
  };

  return (
    <section className="chat" aria-label="Chat com o Redator-Chefe">
      <div className="chat-head">
        <div>
          <p className="kicker">Cartas à redação</p>
          <h3>Pergunte ao Redator-Chefe</h3>
        </div>
        <div className="chat-head-actions">
          <span className="chat-status">Online</span>
          {hasHistory && (
            <button className="link-button byline" onClick={clear}>Limpar</button>
          )}
        </div>
      </div>

      <div className="chat-log" ref={logRef} aria-live="polite">
        {messages.map((message, i) => (
          <Bubble key={i} message={message} />
        ))}
        {sending && (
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
          <button key={s} className="chip" onClick={() => submit(s)} disabled={sending}>
            {s}
          </button>
        ))}
      </div>

      <form
        className="chat-input"
        onSubmit={(e) => {
          e.preventDefault();
          submit(input);
        }}
      >
        <input
          className="input"
          value={input}
          maxLength={MAX_MESSAGE_LENGTH}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ex.: notícias sobre inteligência artificial"
          aria-label="Sua mensagem"
        />
        <button type="submit" className="btn btn-primary" disabled={sending || !input.trim()}>
          {sending ? "Enviando…" : "Enviar telegrama"}
        </button>
      </form>
    </section>
  );
}
