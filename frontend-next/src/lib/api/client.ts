/** Cliente HTTP único do frontend: monta a URL, envia JSON e padroniza os erros. */

export const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL?.replace(/\/$/, "") || "http://localhost:8000";

export function apiUrl(path: string) {
  return `${API_BASE_URL}${path.startsWith("/") ? path : `/${path}`}`;
}

export class ApiError extends Error {
  constructor(
    message: string,
    readonly status: number,
  ) {
    super(message);
  }
}

/** Extrai uma mensagem legível do corpo de erro do FastAPI (texto ou lista de validação). */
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

interface RequestOptions extends Omit<RequestInit, "body"> {
  /** Corpo que será serializado como JSON. */
  json?: unknown;
}

export async function request<T>(path: string, { json, headers, ...init }: RequestOptions = {}): Promise<T> {
  let res: Response;
  try {
    res = await fetch(apiUrl(path), {
      ...init,
      headers: { "Content-Type": "application/json", ...headers },
      body: json === undefined ? undefined : JSON.stringify(json),
    });
  } catch {
    throw new ApiError("Não consegui falar com a redação. Verifique se o backend está rodando.", 0);
  }

  const data = await res.json().catch(() => null);
  if (!res.ok) throw new ApiError(readDetail(data) || "Algo deu errado. Tente novamente.", res.status);
  return data as T;
}

export function errorMessage(err: unknown) {
  return err instanceof Error ? err.message : "Erro inesperado. Tente novamente.";
}
