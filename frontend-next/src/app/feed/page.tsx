"use client";

import { useState } from "react";
import { PageIntro, PageShell } from "@/components/layout/PageShell";
import { FeedCard, FeedSkeleton } from "@/features/news/NewsLists";
import { useTimeline } from "@/features/news/useTimeline";
import { FEED_TEMAS, TEMA_LABELS } from "@/features/news/utils";

export default function FeedPage() {
  const timeline = useTimeline();
  const [query, setQuery] = useState("");

  const clearSearch = () => {
    timeline.clearSearch();
    setQuery("");
  };

  return (
    <PageShell compact>
      <PageIntro kicker="Timeline" title="Tudo o que saiu do prelo hoje">
        Manchetes agregadas dos principais veículos brasileiros, atualizadas a cada cinco minutos. Filtre por editoria ou
        busque qualquer assunto.
      </PageIntro>

      <div className="feed-toolbar">
        <div className="chips" role="tablist" aria-label="Editorias">
          {FEED_TEMAS.map((t) => {
            const active = !timeline.search && timeline.tema === t;
            return (
              <button
                key={t}
                role="tab"
                aria-selected={active}
                className={`chip ${active ? "active" : ""}`}
                onClick={() => {
                  setQuery("");
                  timeline.setTema(t);
                }}
              >
                {t === "todos" ? "Todas" : TEMA_LABELS[t]}
              </button>
            );
          })}
        </div>
        <form
          className="feed-search"
          role="search"
          onSubmit={(e) => {
            e.preventDefault();
            if (query.trim().length >= 2) timeline.runSearch(query.trim());
          }}
        >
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

      {timeline.search && (
        <p className="muted search-summary">
          {timeline.search.results.length} resultado(s) para <strong>“{timeline.search.term}”</strong> ·{" "}
          <button className="link-button" onClick={clearSearch}>voltar à timeline</button>
        </p>
      )}

      {timeline.error && (
        <p className="alert alert-error" role="alert">
          {timeline.error} <button className="link-button" onClick={timeline.retry}>Tentar de novo</button>
        </p>
      )}

      <main>
        {timeline.loading ? (
          <FeedSkeleton />
        ) : timeline.shown.length > 0 ? (
          <>
            <div className="feed-grid">
              {timeline.shown.map((news) => (
                <FeedCard key={news.url} news={news} />
              ))}
            </div>
            <div className="feed-end">
              {timeline.remaining > 0 ? (
                <button className="btn" onClick={timeline.showMore}>
                  Carregar mais ({timeline.remaining} restantes)
                </button>
              ) : (
                <p className="byline">— Fim da bobina —</p>
              )}
            </div>
          </>
        ) : (
          !timeline.error && <p className="empty">Nenhuma notícia encontrada nos cabos do telégrafo.</p>
        )}
      </main>
    </PageShell>
  );
}
