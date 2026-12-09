"use client";

import { useEffect, useState } from "react";
import type { News } from "@/lib/api";

const BACKGROUNDS = [1, 2, 3, 4, 5, 6, 7, 8].map((i) => `/assets/bg${i}.jpg`);
const ROTATE_MS = 8000;

interface Props {
  headlines: News[];
  error?: string;
  onRetry?: () => void;
  /** Avisa a página qual manchete está em destaque (para não repeti-la na lista). */
  onChange?: (index: number) => void;
}

/** Manchete principal em carrossel, com foto de fundo e troca automática. */
export function LeadStory({ headlines, error, onRetry, onChange }: Props) {
  const [current, setCurrent] = useState(0);
  const [paused, setPaused] = useState(false);
  const total = headlines.length;

  useEffect(() => {
    if (total < 2 || paused) return;
    const timer = setInterval(() => setCurrent((i) => (i + 1) % total), ROTATE_MS);
    return () => clearInterval(timer);
  }, [total, paused]);

  useEffect(() => {
    onChange?.(current);
  }, [current, onChange]);

  const lead = headlines[current];
  const go = (delta: number) => setCurrent((i) => (i + delta + total) % total);

  return (
    <article
      className="lead"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      aria-roledescription="carrossel"
    >
      {BACKGROUNDS.map((src, i) => (
        <div
          key={src}
          className={`lead-bg ${i === current % BACKGROUNDS.length ? "visible" : ""}`}
          style={{ backgroundImage: `url('${src}')` }}
          aria-hidden
        />
      ))}

      <div className="lead-body">
        <span className="lead-tag">{lead ? "Últimas notícias" : "Aguarde"}</span>
        <h3 className="lead-title">
          {lead ? (
            <a href={lead.url} target="_blank" rel="noreferrer">{lead.title}</a>
          ) : (
            error || "O redator está no telefone com as fontes…"
          )}
        </h3>
        <div className="lead-meta">
          <span>{lead ? `Fonte: ${lead.site}` : " "}</span>
          {total > 1 ? (
            <div className="lead-controls">
              <button onClick={() => go(-1)} aria-label="Manchete anterior">←</button>
              <span>{current + 1} / {total}</span>
              <button onClick={() => go(1)} aria-label="Próxima manchete">→</button>
            </div>
          ) : (
            error &&
            onRetry && (
              <button className="btn btn-small btn-on-dark" onClick={onRetry}>
                Tentar de novo
              </button>
            )
          )}
        </div>
      </div>

      {total > 1 && (
        <div className="lead-progress">
          {headlines.map((h, i) => (
            <button
              key={h.url}
              className={i === current ? "active" : ""}
              onClick={() => setCurrent(i)}
              aria-label={`Ir para manchete ${i + 1}`}
            />
          ))}
        </div>
      )}
    </article>
  );
}
