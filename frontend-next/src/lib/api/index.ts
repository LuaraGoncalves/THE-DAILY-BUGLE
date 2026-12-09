/** Uma função por endpoint do backend. Os componentes nunca montam URLs diretamente. */
import { request } from "./client";
import type { AnswerResult, AuthResponse, ChatHistoryItem, Comic, DailyGames, GameType, News } from "./types";

export * from "./client";
export type * from "./types";

const withCookie = { credentials: "include" } as const;

export const newsApi = {
  headlines: (tema = "geral") => request<News[]>(`/news/carousel?tema=${encodeURIComponent(tema)}`),
  wire: (tema = "urgente") => request<News[]>(`/news/teletype?tema=${encodeURIComponent(tema)}`),
  all: () => request<News[]>("/news/all"),
  search: (q: string) => request<News[]>(`/news/search?q=${encodeURIComponent(q)}`),
};

export const authApi = {
  register: (nome: string, email: string, senha: string) =>
    request<{ message: string }>("/register", { method: "POST", json: { nome, email, senha } }),
  verify: (email: string, code: string) => request<AuthResponse>("/verify", { method: "POST", json: { email, code } }),
  login: (email: string, senha: string) => request<AuthResponse>("/login", { method: "POST", json: { email, senha } }),
};

export const chatApi = {
  send: (message: string) => request<{ response: string }>("/chat", { method: "POST", json: { message }, ...withCookie }),
  history: () => request<ChatHistoryItem[]>("/history", withCookie),
  clear: () => request<{ deleted: number }>("/history", { method: "DELETE", ...withCookie }),
};

export const gamesApi = {
  daily: () => request<DailyGames>("/games/daily"),
  check: (game_type: GameType, answer: string, reveal = false) =>
    request<AnswerResult>("/games/check", { method: "POST", json: { game_type, answer, reveal } }),
  comic: () => request<Comic>("/games/comic"),
};
