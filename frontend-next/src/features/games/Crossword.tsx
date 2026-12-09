"use client";

import { useRef, useState } from "react";
import { GameCard } from "./GameCard";
import { CLUE_NUMBERS, CLUES, emptyGrid, gridStatus, isBlock, SIZE, SOLUTION } from "./crosswordData";

type Direction = "across" | "down";

const ARROWS: Record<string, [number, number]> = {
  ArrowUp: [-1, 0],
  ArrowDown: [1, 0],
  ArrowLeft: [0, -1],
  ArrowRight: [0, 1],
};

/** Palavras cruzadas com navegação pelo teclado e correção casa a casa. */
export function Crossword() {
  const [grid, setGrid] = useState<string[][]>(emptyGrid);
  const [checked, setChecked] = useState(false);
  const [direction, setDirection] = useState<Direction>("across");
  const cells = useRef<(HTMLInputElement | null)[]>([]);

  const focus = (r: number, c: number) => cells.current[r * SIZE + c]?.focus();

  /** Vai para a próxima casa branca na direção indicada. */
  const step = (r: number, c: number, dr: number, dc: number) => {
    for (let nr = r + dr, nc = c + dc; nr >= 0 && nr < SIZE && nc >= 0 && nc < SIZE; nr += dr, nc += dc) {
      if (!isBlock(nr, nc)) return focus(nr, nc);
    }
  };

  const forward = (sign: 1 | -1): [number, number] => (direction === "down" ? [sign, 0] : [0, sign]);

  const setCell = (r: number, c: number, value: string) => {
    const letter = value.toUpperCase().replace(/[^A-Z]/g, "").slice(-1);
    setGrid((prev) => prev.map((row, ri) => row.map((cell, ci) => (ri === r && ci === c ? letter : cell))));
    setChecked(false);
    if (letter) step(r, c, ...forward(1));
  };

  const onKeyDown = (r: number, c: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    const arrow = ARROWS[e.key];
    if (arrow) {
      e.preventDefault();
      setDirection(arrow[0] ? "down" : "across");
      step(r, c, ...arrow);
    } else if (e.key === "Backspace" && !grid[r][c]) {
      e.preventDefault();
      step(r, c, ...forward(-1));
    }
  };

  const reset = () => {
    setGrid(emptyGrid());
    setChecked(false);
    focus(0, 0);
  };

  const { filled, solved } = gridStatus(grid);

  return (
    <GameCard kicker="Passatempo" title="Palavras cruzadas">
      <div className="crossword-wrap">
        <div className="crossword" role="grid" aria-label="Palavras cruzadas 5 por 5">
          {SOLUTION.map((row, r) =>
            row.split("").map((solution, c) => {
              const key = `${r}-${c}`;
              if (solution === "#") return <div key={key} className="crossword-cell block" aria-hidden />;
              const status = checked && grid[r][c] ? (grid[r][c] === solution ? "ok" : "bad") : "";
              return (
                <div key={key} className={`crossword-cell ${status}`}>
                  {CLUE_NUMBERS[key] && <span className="crossword-num">{CLUE_NUMBERS[key]}</span>}
                  <input
                    ref={(el) => {
                      cells.current[r * SIZE + c] = el;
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
            }),
          )}
        </div>

        <div className="clues">
          <h4>Horizontais</h4>
          <ol>
            {CLUES.across.map(([n, clue]) => (
              <li key={n}><b>{n}</b>{clue}</li>
            ))}
          </ol>
          <h4>Verticais</h4>
          <ol>
            {CLUES.down.map(([n, clue]) => (
              <li key={n}><b>{n}</b>{clue}</li>
            ))}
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
        <button className="link-button byline" onClick={reset}>Limpar grade</button>
      </div>
    </GameCard>
  );
}
