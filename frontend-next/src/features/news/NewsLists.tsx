import type { News } from "@/lib/api";
import { SkeletonLines } from "@/components/ui/Skeleton";
import { formatNewsDate, TEMA_LABELS } from "./utils";

/** Manchetes secundárias em duas colunas, abaixo da principal. */
export function HeadlineList({ items }: { items: News[] }) {
  if (items.length === 0) return null;
  return (
    <ul className="headline-list">
      {items.map((h) => (
        <li key={h.url}>
          <span className="byline">{h.site}</span>
          <a href={h.url} target="_blank" rel="noreferrer">{h.title}</a>
        </li>
      ))}
    </ul>
  );
}

/** Coluna do teletipo: lista rolável de despachos curtos. */
export function WireList({ items, limit = 15 }: { items: News[]; limit?: number }) {
  return (
    <div className="teletype">
      {items.length > 0
        ? items.slice(0, limit).map((n) => (
            <div className="story" key={n.url}>
              <a href={n.url} target="_blank" rel="noreferrer">{n.title}</a>
              <span className="byline">{n.site}</span>
            </div>
          ))
        : Array.from({ length: 6 }).map((_, i) => (
            <div className="story" key={i}>
              <SkeletonLines widths={["95%", "70%"]} />
              <SkeletonLines widths={["30%"]} height="0.6em" />
            </div>
          ))}
    </div>
  );
}

/** Cartão da timeline. */
export function FeedCard({ news }: { news: News }) {
  return (
    <article className="feed-card">
      <div className="feed-card-meta">
        <span className="kicker">{TEMA_LABELS[news.tema || "geral"] ?? news.tema}</span>
        <span className="byline">{formatNewsDate(news.published_at) ?? ""}</span>
      </div>
      <h3>
        <a href={news.url} target="_blank" rel="noreferrer">{news.title}</a>
      </h3>
      <span className="byline">{news.site}</span>
    </article>
  );
}

export function FeedSkeleton({ count = 9 }: { count?: number }) {
  return (
    <div className="feed-grid" aria-busy="true">
      {Array.from({ length: count }).map((_, i) => (
        <div className="feed-card" key={i}>
          <SkeletonLines widths={["40%"]} height="0.6em" />
          <SkeletonLines widths={["100%", "75%"]} height="1.1em" />
        </div>
      ))}
    </div>
  );
}
