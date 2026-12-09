"use client";

import { useState } from "react";
import { SkeletonLines } from "@/components/ui/Skeleton";
import { errorMessage, gamesApi, type AnswerResult, type GameType } from "@/lib/api";
import { GameCard } from "./GameCard";

interface Props {
  type: Exclude<GameType, "quiz">;
  kicker: string;
  title: string;
  question?: string;
}

/** Enigma e desafio lógico: o leitor digita a resposta, que é conferida no servidor. */
export function OpenAnswerGame({ type, kicker, title, question }: Props) {
  const [answer, setAnswer] = useState("");
  const [result, setResult] = useState<AnswerResult | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const check = async (reveal: boolean) => {
    setBusy(true);
    setError("");
    try {
      setResult(await gamesApi.check(type, answer, reveal));
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  const finished = Boolean(result?.correct || result?.answer);

  return (
    <GameCard kicker={kicker} title={title}>
      {!question ? (
        <div>
          <SkeletonLines widths={["100%", "60%"]} />
        </div>
      ) : (
        <>
          <p className="game-question">{question}</p>
          <form
            className="answer-row"
            onSubmit={(e) => {
              e.preventDefault();
              if (answer.trim()) check(false);
            }}
          >
            <input
              className="input"
              value={answer}
              onChange={(e) => setAnswer(e.target.value)}
              placeholder="Sua resposta…"
              aria-label={`Resposta: ${title}`}
              disabled={finished}
              maxLength={200}
            />
            <button className="btn btn-primary" disabled={busy || !answer.trim() || finished}>
              Responder
            </button>
          </form>

          {result && (
            <p className={`alert ${result.correct ? "alert-success" : "alert-error"}`} role="status">
              {result.correct ? "Correto! A redação está impressionada." : result.message}
              {result.answer && (
                <>
                  <br />
                  Resposta oficial: <strong>{result.answer}</strong>
                </>
              )}
            </p>
          )}
          {error && <p className="alert alert-error">{error}</p>}

          {!finished && (
            <div className="game-actions">
              <button className="link-button byline" onClick={() => check(true)} disabled={busy}>
                Desistir e ver a resposta
              </button>
            </div>
          )}
        </>
      )}
    </GameCard>
  );
}
