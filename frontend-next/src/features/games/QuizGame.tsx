"use client";

import { useState } from "react";
import { SkeletonLines } from "@/components/ui/Skeleton";
import { errorMessage, gamesApi, type AnswerResult, type DailyGames } from "@/lib/api";
import { GameCard } from "./GameCard";

const LETTERS = "ABCD";

function optionState(letter: string, selected: string, result: AnswerResult | null) {
  if (!result) return selected === letter ? "selected" : "";
  if (letter === result.answer) return "correct";
  return letter === selected ? "wrong" : "";
}

/** Quiz de múltipla escolha. O gabarito aparece depois da tentativa. */
export function QuizGame({ quiz }: { quiz?: DailyGames["quiz"] }) {
  const [selected, setSelected] = useState("");
  const [result, setResult] = useState<AnswerResult | null>(null);
  const [error, setError] = useState("");

  const submit = async () => {
    setError("");
    try {
      setResult(await gamesApi.check("quiz", selected));
    } catch (err) {
      setError(errorMessage(err));
    }
  };

  return (
    <GameCard kicker="Teste seus conhecimentos" title="Quiz do dia">
      {!quiz ? (
        <SkeletonLines widths={["80%"]} />
      ) : (
        <>
          <p className="game-question">{quiz.question}</p>
          <div className="quiz-options" role="radiogroup" aria-label="Alternativas">
            {quiz.options.map((option, idx) => {
              const letter = LETTERS[idx];
              return (
                <button
                  key={letter}
                  role="radio"
                  aria-checked={selected === letter}
                  className={`quiz-option ${optionState(letter, selected, result)}`}
                  onClick={() => setSelected(letter)}
                  disabled={Boolean(result)}
                >
                  <span className="quiz-letter">{letter}</span>
                  {option}
                </button>
              );
            })}
          </div>

          {result ? (
            <p className={`alert ${result.correct ? "alert-success" : "alert-error"}`} role="status">
              <strong>{result.correct ? "Resposta correta!" : `Não foi dessa vez — era a ${result.answer}.`}</strong>
              {result.explanation && (
                <>
                  <br />
                  {result.explanation}
                </>
              )}
            </p>
          ) : (
            <button className="btn btn-primary btn-block" onClick={submit} disabled={!selected}>
              Verificar gabarito
            </button>
          )}
          {error && <p className="alert alert-error">{error}</p>}
        </>
      )}
    </GameCard>
  );
}
