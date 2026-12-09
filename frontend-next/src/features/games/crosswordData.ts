/** Grade 5x5 das palavras cruzadas. "#" é casa preta. */
export const SOLUTION = ["TEMPO", "E#A##", "ILHAS", "A#A##", "##LUA"];
export const SIZE = SOLUTION.length;

/** Números das pistas, posicionados por "linha-coluna". */
export const CLUE_NUMBERS: Record<string, number> = { "0-0": 1, "0-2": 2, "2-0": 3, "4-2": 4 };

export const CLUES = {
  across: [
    [1, "Algo que passa sem você ver."],
    [3, "Porções de terra cercadas de mar."],
    [4, "Satélite natural da Terra."],
  ],
  down: [
    [1, "Onde a aranha mora."],
    [2, "O famoso Taj na Índia."],
  ],
} as const;

export const isBlock = (r: number, c: number) => SOLUTION[r][c] === "#";
export const emptyGrid = () => SOLUTION.map((row) => row.split("").map(() => ""));

export function gridStatus(grid: string[][]) {
  let filled = true;
  let solved = true;
  grid.forEach((row, r) =>
    row.forEach((cell, c) => {
      if (isBlock(r, c)) return;
      if (!cell) filled = false;
      if (cell !== SOLUTION[r][c]) solved = false;
    }),
  );
  return { filled, solved };
}
