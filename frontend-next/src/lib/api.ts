export const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL?.replace(/\/$/, "") ||
  "http://localhost:8000";

export function apiUrl(path: string) {
  return `${API_BASE_URL}${path.startsWith("/") ? path : `/${path}`}`;
}

export interface News {
  site: string;
  title: string;
  url: string;
  tema?: string;
  published_at?: string;
}

export class ApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

/** Extrai uma mensagem legível do corpo de erro do FastAPI (string ou lista de validação). */
function readDetail(data: unknown): string | null {
  if (!data || typeof data !== "object") return null;
  const detail = (data as { detail?: unknown }).detail;
  if (typeof detail === "string") return detail;
  if (Array.isArray(detail) && detail.length > 0) {
    const first = detail[0] as { msg?: string };
    return first.msg?.replace(/^Value error, /, "") ?? null;
  }
  return null;
}

/** fetch com JSON, tratamento de erro padronizado e mensagem amigável quando o backend está fora. */
export async function apiFetch<T>(path: string, init: RequestInit = {}): Promise<T> {
  let res: Response;
  try {
    res = await fetch(apiUrl(path), {
      ...init,
      headers: { "Content-Type": "application/json", ...(init.headers || {}) },
    });
  } catch {
    throw new ApiError("Não consegui falar com a redação. Verifique se o backend está rodando.", 0);
  }

  const data = await res.json().catch(() => null);
  if (!res.ok) {
    throw new ApiError(readDetail(data) || "Algo deu errado. Tente novamente.", res.status);
  }
  return data as T;
}

export function errorMessage(err: unknown) {
  return err instanceof Error ? err.message : "Erro inesperado. Tente novamente.";
}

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

export const TEMA_LABELS: Record<string, string> = {
  geral: "Geral",
  urgente: "Urgente",
  politica: "Política",
  economia: "Economia",
  tecnologia: "Tecnologia",
  esportes: "Esportes",
  busca: "Busca",
};
