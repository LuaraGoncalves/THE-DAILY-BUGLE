/** Tipos que espelham os schemas do backend (backend/app/schemas). */

export interface News {
  site: string;
  title: string;
  url: string;
  tema?: string | null;
  published_at?: string | null;
}

export interface Reader {
  name: string;
  email: string;
  is_subscriber: boolean;
}

export interface AuthResponse {
  message: string;
  user: Reader;
}

export interface ChatHistoryItem {
  id: number;
  user_message: string;
  bot_response: string;
}

export type GameType = "enigma" | "logic" | "quiz";

export interface DailyGames {
  enigma?: { question: string };
  logic?: { question: string };
  quiz?: { question: string; options: string[] };
}

export interface AnswerResult {
  correct: boolean;
  message: string;
  answer?: string | null;
  explanation?: string | null;
}

export interface Comic {
  title: string;
  img: string;
  alt: string;
  url: string;
}
