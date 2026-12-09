import type { ReactNode } from "react";

/** Moldura comum dos jogos: rubrica, título e conteúdo. */
export function GameCard({ kicker, title, children }: { kicker: string; title: string; children: ReactNode }) {
  return (
    <article className="game-card">
      <div>
        <p className="kicker">{kicker}</p>
        <h3>{title}</h3>
      </div>
      {children}
    </article>
  );
}
