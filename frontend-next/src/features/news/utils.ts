import type { News } from "@/lib/api";

export const TEMA_LABELS: Record<string, string> = {
  geral: "Geral",
  urgente: "Urgente",
  politica: "Política",
  economia: "Economia",
  tecnologia: "Tecnologia",
  esportes: "Esportes",
  busca: "Busca",
};

export const FEED_TEMAS = ["todos", "geral", "urgente", "politica", "economia", "tecnologia", "esportes"];

/** Remove notícias repetidas pelo título. */
export function uniqueByTitle<T extends { title: string }>(items: T[]): T[] {
  const seen = new Set<string>();
  return items.filter((item) => {
    const key = item.title.trim().toLowerCase();
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

/** Intercala as editorias para a timeline não emendar dezenas de matérias do mesmo tema. */
export function interleaveByTema(items: News[]) {
  const groups = new Map<string, News[]>();
  for (const item of items) {
    const key = item.tema || "geral";
    groups.set(key, [...(groups.get(key) || []), item]);
  }
  const queues = [...groups.values()];
  const result: News[] = [];
  while (queues.some((q) => q.length)) {
    for (const q of queues) {
      const next = q.shift();
      if (next) result.push(next);
    }
  }
  return result;
}

export function formatNewsDate(value?: string | null) {
  if (!value) return null;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return null;
  return date.toLocaleString("pt-BR", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" });
}
