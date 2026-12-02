"use client";

import { useEffect, useRef, useState } from "react";
import { Masthead, SiteFooter } from "@/components/Masthead";
import { apiFetch, errorMessage } from "@/lib/api";

interface DailyGames {
  enigma?: { question: string };
  logic?: { question: string };
  quiz?: { question: string; options: string[] };
}

interface CheckResult {
  correct: boolean;
  message: string;
  answer?: string | null;
  explanation?: string | null;
}

interface Comic {
  title: string;
  img: string;
  alt: string;
  url: string;
}

type GameType = "enigma" | "logic" | "quiz";

function checkAnswer(game_type: GameType, answer: string, reveal = false) {
  return apiFetch<CheckResult>("/games/check", {
    method: "POST",
    body: JSON.stringify({ game_type, answer, reveal }),
  });
}

/* ------------------------------------------------------------------ */
/* Enigma e Desafio lógico: resposta livre                             */
/* ------------------------------------------------------------------ */
function OpenAnswerGame({ type, kicker, title, question }: { type: GameType; kicker: string; title: string; question?: string }) {
  const [answer, setAnswer] = useState("");
  const [result, setResult] = useState<CheckResult | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const run = async (reveal: boolean) => {
    setBusy(true);
    setError("");
    try {
      setResult(await checkAnswer(type, answer, reveal));
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  const solved = result?.correct || (result && result.answer);

  return (
    <article className="game-card">
      <div>
        <p className="kicker">{kicker}</p>
        <h3>{title}</h3>
      </div>
      {question ? (
        <p className="game-question">{question}</p>
      ) : (
        <div>
          <span className="skeleton skeleton-line" style={{ width: "100%" }} />
          <span className="skeleton skeleton-line" style={{ width: "60%" }} />
        </div>
      )}

      {question && (
        <>
          <form
            className="answer-row"
            onSubmit={(e) => {
              e.preventDefault();
              if (answer.trim()) run(false);
            }}
          >
            <input
              className="input"
              value={answer}
              onChange={(e) => setAnswer(e.target.value)}
              placeholder="Sua resposta…"
              aria-label={`Resposta do ${title}`}
              disabled={Boolean(solved)}
              maxLength={200}
            />
            <button className="btn btn-primary" disabled={busy || !answer.trim() || Boolean(solved)}>
              Responder
            </button>
          </form>

          {result && (
            <p className={`alert ${result.correct ? "alert-success" : result.answer ? "alert-error" : "alert-error"}`} role="status">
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

          {!solved && (
            <div className="game-actions">
              <button className="link-button byline" onClick={() => run(true)} disabled={busy}>
                Desistir e ver a resposta
              </button>
            </div>
          )}
        </>
      )}
    </article>
  );
}

/* ------------------------------------------------------------------ */
/* Quiz                                                                */
/* ------------------------------------------------------------------ */
function QuizGame({ quiz }: { quiz?: DailyGames["quiz"] }) {
  const [selected, setSelected] = useState("");
  const [result, setResult] = useState<CheckResult | null>(null);
  const [error, setError] = useState("");

  const submit = async () => {
    setError("");
    try {
      setResult(await checkAnswer("quiz", selected));
    } catch (err) {
      setError(errorMessage(err));
    }
  };

  return (
    <article className="game-card">
      <div>
        <p className="kicker">Teste seus conhecimentos</p>
        <h3>Quiz do dia</h3>
      </div>
      {quiz ? <p className="game-question">{quiz.question}</p> : <span className="skeleton skeleton-line" style={{ width: "80%" }} />}

      {quiz && (
        <>
          <div className="quiz-options" role="radiogroup" aria-label="Alternativas">
            {quiz.options.map((option, idx) => {
              const letter = "ABCD"[idx];
              let state = selected === letter ? "selected" : "";
              if (result) {
                if (letter === result.answer) state = "correct";
                else if (letter === selected) state = "wrong";
                else state = "";
              }
              return (
                <button
                  key={letter}
                  role="radio"
                  aria-checked={selected === letter}
                  className={`quiz-option ${state}`}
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
    </article>
  );
}

/* ------------------------------------------------------------------ */
/* Tirinha                                                             */
/* ------------------------------------------------------------------ */
function ComicStrip() {
  const [comic, setComic] = useState<Comic | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    apiFetch<Comic>("/games/comic")
      .then(setComic)
      .catch(() => setError("Problemas na gráfica: a tirinha não chegou hoje."));
  }, []);

  return (
    <article className="game-card">
      <div>
        <p className="kicker">Humor importado</p>
        <h3>Tirinha do dia</h3>
      </div>
      {comic ? (
        <figure className="comic">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={comic.img} alt={comic.alt || comic.title} title={comic.alt} loading="lazy" />
          <figcaption>
            “{comic.title}” — <a href={comic.url} target="_blank" rel="noreferrer">xkcd</a>, de Randall Munroe (em inglês)
          </figcaption>
        </figure>
      ) : error ? (
        <p className="empty">{error}</p>
      ) : (
        <span className="skeleton" style={{ height: 240 }} />
      )}
    </article>
  );
}

/* ------------------------------------------------------------------ */
/* Palavras cruzadas                                                   */
/* ------------------------------------------------------------------ */
const SOLUTION = ["TEMPO", "E#A##", "ILHAS", "A#A##", "##LUA"];
const NUMBERS: Record<string, number> = { "0-0": 1, "0-2": 2, "2-0": 3, "4-2": 4 };
const SIZE = 5;
const isBlock = (r: number, c: number) => SOLUTION[r][c] === "#";
const emptyGrid = () => SOLUTION.map((row) => row.split("").map(() => ""));

function Crossword() {
  const [grid, setGrid] = useState<string[][]>(emptyGrid);
  const [checked, setChecked] = useState(false);
  const [direction, setDirection] = useState<"across" | "down">("across");
  const refs = useRef<(HTMLInputElement | null)[]>([]);

  const focus = (r: number, c: number) => refs.current[r * SIZE + c]?.focus();

  // Procura a próxima casa livre na direção indicada
  const step = (r: number, c: number, dr: number, dc: number) => {
    let nr = r + dr;
    let nc = c + dc;
    while (nr >= 0 && nr < SIZE && nc >= 0 && nc < SIZE) {
      if (!isBlock(nr, nc)) return focus(nr, nc);
      nr += dr;
      nc += dc;
    }
  };

  const setCell = (r: number, c: number, value: string) => {
    const letter = value.toUpperCase().replace(/[^A-Z]/g, "").slice(-1);
    setGrid((prev) => prev.map((row, ri) => row.map((cell, ci) => (ri === r && ci === c ? letter : cell))));
    setChecked(false);
    if (letter) step(r, c, direction === "down" ? 1 : 0, direction === "across" ? 1 : 0);
  };

  const onKeyDown = (r: number, c: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    const moves: Record<string, [number, number]> = { ArrowUp: [-1, 0], ArrowDown: [1, 0], ArrowLeft: [0, -1], ArrowRight: [0, 1] };
    if (moves[e.key]) {
      e.preventDefault();
      const [dr, dc] = moves[e.key];
      setDirection(dr ? "down" : "across");
      step(r, c, dr, dc);
    } else if (e.key === "Backspace" && !grid[r][c]) {
      e.preventDefault();
      step(r, c, direction === "down" ? -1 : 0, direction === "across" ? -1 : 0);
    }
  };

  const filled = grid.every((row, r) => row.every((cell, c) => isBlock(r, c) || cell));
  const solved = grid.every((row, r) => row.every((cell, c) => isBlock(r, c) || cell === SOLUTION[r][c]));

  return (
    <article className="game-card">
      <div>
        <p className="kicker">Passatempo</p>
        <h3>Palavras cruzadas</h3>
      </div>
      <div className="crossword-wrap">
        <div className="crossword" role="grid" aria-label="Palavras cruzadas 5 por 5">
          {SOLUTION.map((row, r) =>
            row.split("").map((sol, c) => {
              if (sol === "#") return <div key={`${r}-${c}`} className="crossword-cell block" aria-hidden />;
              const status = checked && grid[r][c] ? (grid[r][c] === sol ? "ok" : "bad") : "";
              return (
                <div key={`${r}-${c}`} className={`crossword-cell ${status}`}>
                  {NUMBERS[`${r}-${c}`] && <span className="crossword-num">{NUMBERS[`${r}-${c}`]}</span>}
                  <input
                    ref={(el) => {
                      refs.current[r * SIZE + c] = el;
                    }}
                    value={grid[r][c]}
                    onChange={(e) => setCell(r, c, e.target.value)}
                    onKeyDown={(e) => onKeyDown(r, c, e)}
                    maxLength={2}
                    autoComplete="off"
                    autoCapitalize="characters"
                    spellCheck={false}
                    aria-label={`Linha ${r + 1}, coluna ${c + 1}`}
                  />
                </div>
              );
            })
          )}
        </div>

        <div className="clues">
          <h4>Horizontais</h4>
          <ol>
            <li><b>1</b>Algo que passa sem você ver.</li>
            <li><b>3</b>Porções de terra cercadas de mar.</li>
            <li><b>4</b>Satélite natural da Terra.</li>
          </ol>
          <h4>Verticais</h4>
          <ol>
            <li><b>1</b>Onde a aranha mora.</li>
            <li><b>2</b>O famoso Taj na Índia.</li>
          </ol>
          <p className="byline">Dica: use as setas para mudar de direção.</p>
        </div>
      </div>

      {checked && (
        <p className={`alert ${solved ? "alert-success" : "alert-error"}`} role="status">
          {solved
            ? "Parabéns! Você completou as palavras cruzadas."
            : filled
              ? "Quase lá: as letras em vermelho estão erradas."
              : "Ainda há casas vazias. As letras em vermelho estão erradas."}
        </p>
      )}

      <div className="game-actions">
        <button className="btn btn-primary" onClick={() => setChecked(true)}>Verificar</button>
        <button
          className="link-button byline"
          onClick={() => {
            setGrid(emptyGrid());
            setChecked(false);
            focus(0, 0);
          }}
        >
          Limpar grade
        </button>
      </div>
    </article>
  );
}

/* ------------------------------------------------------------------ */
export default function JogosPage() {
  const [games, setGames] = useState<DailyGames | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    apiFetch<DailyGames>("/games/daily")
      .then((data) => {
        if (!data.quiz) setError("Os jogos do dia ainda não foram cadastrados. Rode o seed do backend.");
        setGames(data);
      })
      .catch((err) => setError(errorMessage(err)));
  }, []);

  return (
    <div className="page">
      <Masthead compact />

      <section className="page-intro">
        <p className="kicker">Caderno de entretenimento</p>
        <h2>Diversão e lógica para a mente ociosa</h2>
        <p className="muted">Um enigma, um desafio lógico e um quiz novos a cada dia — iguais para todos os leitores.</p>
      </section>

      {error && <p className="alert alert-error" role="alert">{error}</p>}

      <main className="games-grid">
        <OpenAnswerGame type="enigma" kicker="Charada" title="O enigma do redator" question={games?.enigma?.question} />
        <OpenAnswerGame type="logic" kicker="Raciocínio" title="Desafio lógico" question={games?.logic?.question} />
        <QuizGame quiz={games?.quiz} />
        <Crossword />
        <div style={{ gridColumn: "1 / -1" }}>
          <ComicStrip />
        </div>
      </main>

      <SiteFooter />
    </div>
  );
}
