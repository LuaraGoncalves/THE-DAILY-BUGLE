"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { Masthead, SiteFooter } from "@/components/Masthead";
import { apiFetch, errorMessage, TEMA_LABELS, uniqueByTitle, type News } from "@/lib/api";

const TEMAS = ["todos", "geral", "urgente", "politica", "economia", "tecnologia", "esportes"];
const PAGE_SIZE = 24;

// Intercala as editorias para a timeline não ficar com dezenas de matérias do mesmo tema em sequência
function interleave(items: News[]) {
  const groups = new Map<string, News[]>();
  for (const item of items) {
    const key = item.tema || "geral";
    groups.set(key, [...(groups.get(key) || []), item]);
  }
  const result: News[] = [];
  const queues = [...groups.values()];
  while (queues.some((q) => q.length)) {
    for (const q of queues) {
      const next = q.shift();
      if (next) result.push(next);
    }
  }
  return result;
}

function formatDate(value?: string) {
  if (!value) return null;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return null;
  return date.toLocaleString("pt-BR", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" });
}

export default function FeedPage() {
  const [feed, setFeed] = useState<News[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [tema, setTema] = useState("todos");
  const [visible, setVisible] = useState(PAGE_SIZE);
  const [query, setQuery] = useState("");
  const [searchResults, setSearchResults] = useState<News[] | null>(null);
  const [searchedTerm, setSearchedTerm] = useState("");

  const loadFeed = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const data = await apiFetch<News[]>("/news/all");
      setFeed(interleave(uniqueByTitle(data)));
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadFeed();
  }, [loadFeed]);

  const runSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    const term = query.trim();
    if (term.length < 2) return;
    setLoading(true);
    setError("");
    try {
      const data = await apiFetch<News[]>(`/news/search?q=${encodeURIComponent(term)}`);
      setSearchResults(uniqueByTitle(data));
      setSearchedTerm(term);
      setVisible(PAGE_SIZE);
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  const clearSearch = () => {
    setSearchResults(null);
    setSearchedTerm("");
    setQuery("");
  };

  const filtered = useMemo(() => {
    if (searchResults) return searchResults;
    return tema === "todos" ? feed : feed.filter((n) => n.tema === tema);
  }, [feed, tema, searchResults]);

  const shown = filtered.slice(0, visible);

  return (
    <div className="page">
      <Masthead compact />

      <section className="page-intro">
        <p className="kicker">Timeline</p>
        <h2>Tudo o que saiu do prelo hoje</h2>
        <p className="muted">
          Manchetes agregadas dos principais veículos brasileiros, atualizadas a cada cinco minutos. Filtre por editoria ou
          busque qualquer assunto.
        </p>
      </section>

      <div className="feed-toolbar">
        <div className="chips" role="tablist" aria-label="Editorias">
          {TEMAS.map((t) => (
            <button
              key={t}
              role="tab"
              aria-selected={!searchResults && tema === t}
              className={`chip ${!searchResults && tema === t ? "active" : ""}`}
              onClick={() => {
                clearSearch();
                setTema(t);
                setVisible(PAGE_SIZE);
              }}
            >
              {t === "todos" ? "Todas" : TEMA_LABELS[t]}
            </button>
          ))}
        </div>
        <form className="feed-search" onSubmit={runSearch} role="search">
          <input
            className="input"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Buscar assunto…"
            aria-label="Buscar notícias"
            maxLength={100}
          />
          <button className="btn btn-primary" type="submit" disabled={query.trim().length < 2}>
            Buscar
          </button>
        </form>
      </div>

      {searchResults && (
        <p className="muted" style={{ marginTop: -8 }}>
          {searchResults.length} resultado(s) para <strong>“{searchedTerm}”</strong> ·{" "}
          <button className="link-button" onClick={clearSearch}>voltar à timeline</button>
        </p>
      )}

      {error && (
        <p className="alert alert-error" role="alert">
          {error}{" "}
          <button className="link-button" onClick={loadFeed}>Tentar de novo</button>
        </p>
      )}

      <main>
        {loading ? (
          <div className="feed-grid" aria-busy="true">
            {Array.from({ length: 9 }).map((_, i) => (
              <div className="feed-card" key={i}>
                <span className="skeleton skeleton-line" style={{ width: "40%", height: "0.6em" }} />
                <span className="skeleton skeleton-line" style={{ width: "100%", height: "1.1em" }} />
                <span className="skeleton skeleton-line" style={{ width: "75%", height: "1.1em" }} />
              </div>
            ))}
          </div>
        ) : shown.length > 0 ? (
          <>
            <div className="feed-grid">
              {shown.map((news) => (
                <article className="feed-card" key={news.url}>
                  <div className="feed-card-meta">
                    <span className="kicker" style={{ margin: 0 }}>{TEMA_LABELS[news.tema || "geral"] ?? news.tema}</span>
                    <span className="byline">{formatDate(news.published_at) ?? ""}</span>
                  </div>
                  <h3>
                    <a href={news.url} target="_blank" rel="noreferrer">{news.title}</a>
                  </h3>
                  <span className="byline">{news.site}</span>
                </article>
              ))}
            </div>
            <div className="feed-end">
              {filtered.length > visible ? (
                <button className="btn" onClick={() => setVisible((v) => v + PAGE_SIZE)}>
                  Carregar mais ({filtered.length - visible} restantes)
                </button>
              ) : (
                <p className="byline">— Fim da bobina —</p>
              )}
            </div>
          </>
        ) : (
          !error && <p className="empty">Nenhuma notícia encontrada nos cabos do telégrafo.</p>
        )}
      </main>

      <SiteFooter />
    </div>
  );
}
