"use client";

import { PageIntro, PageShell } from "@/components/layout/PageShell";
import { ComicStrip } from "@/features/games/ComicStrip";
import { Crossword } from "@/features/games/Crossword";
import { OpenAnswerGame } from "@/features/games/OpenAnswerGame";
import { QuizGame } from "@/features/games/QuizGame";
import { gamesApi } from "@/lib/api";
import { useRequest } from "@/lib/useRequest";

export default function JogosPage() {
  const { data: games, error, loading } = useRequest(gamesApi.daily);
  const notSeeded = !loading && !error && games && !games.quiz;

  return (
    <PageShell compact>
      <PageIntro kicker="Caderno de entretenimento" title="Diversão e lógica para a mente ociosa">
        Um enigma, um desafio lógico e um quiz novos a cada dia — iguais para todos os leitores.
      </PageIntro>

      {(error || notSeeded) && (
        <p className="alert alert-error" role="alert">
          {error || "Os jogos do dia ainda não foram cadastrados. Rode o seed do backend."}
        </p>
      )}

      <main className="games-grid">
        <OpenAnswerGame type="enigma" kicker="Charada" title="O enigma do redator" question={games?.enigma?.question} />
        <OpenAnswerGame type="logic" kicker="Raciocínio" title="Desafio lógico" question={games?.logic?.question} />
        <QuizGame quiz={games?.quiz} />
        <Crossword />
        <div className="span-all">
          <ComicStrip />
        </div>
      </main>
    </PageShell>
  );
}
