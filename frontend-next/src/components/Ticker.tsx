import type { News } from "@/lib/api";

export function Ticker({ items }: { items: News[] }) {
  if (items.length === 0) return null;
  const list = items.slice(0, 14);

  return (
    <div className="ticker" role="region" aria-label="Últimas notícias">
      <span className="ticker-label">Plantão</span>
      <div className="ticker-track">
        {/* a lista é duplicada para a rolagem contínua sem emendas */}
        <div className="ticker-items">
          {[...list, ...list].map((n, i) => (
            <a key={i} href={n.url} target="_blank" rel="noreferrer" aria-hidden={i >= list.length} tabIndex={i >= list.length ? -1 : 0}>
              <span>{n.site}</span>
              {n.title}
            </a>
          ))}
        </div>
      </div>
    </div>
  );
}
