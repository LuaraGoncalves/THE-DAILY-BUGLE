"use client";

import { SkeletonBlock } from "@/components/ui/Skeleton";
import { gamesApi } from "@/lib/api";
import { useRequest } from "@/lib/useRequest";
import { GameCard } from "./GameCard";

/** Tirinha do dia (XKCD), entregue pelo backend. */
export function ComicStrip() {
  const { data: comic, error } = useRequest(gamesApi.comic);

  return (
    <GameCard kicker="Humor importado" title="Tirinha do dia">
      {comic ? (
        <figure className="comic">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={comic.img} alt={comic.alt || comic.title} title={comic.alt} loading="lazy" />
          <figcaption>
            “{comic.title}” — <a href={comic.url} target="_blank" rel="noreferrer">xkcd</a>, de Randall Munroe (em inglês)
          </figcaption>
        </figure>
      ) : error ? (
        <p className="empty">Problemas na gráfica: a tirinha não chegou hoje.</p>
      ) : (
        <SkeletonBlock height={240} />
      )}
    </GameCard>
  );
}
