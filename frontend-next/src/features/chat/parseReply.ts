/** Formato das notícias na resposta do backend: "[Fonte] Título - https://..." */
const NEWS_LINE = /^\[(.+?)\]\s+(.+?)\s+-\s+(https?:\/\/\S+)$/;

export interface ReplyNews {
  site: string;
  title: string;
  url: string;
}

export interface ParsedReply {
  text: string;
  news: ReplyNews[];
}

/** Separa o texto do bot da lista de notícias, para exibir as notícias como links. */
export function parseReply(raw: string): ParsedReply {
  const text: string[] = [];
  const news: ReplyNews[] = [];

  for (const line of raw.split("\n")) {
    if (!line.trim()) continue;
    const match = line.trim().match(NEWS_LINE);
    if (match) news.push({ site: match[1], title: match[2], url: match[3] });
    else text.push(line);
  }

  return { text: text.join("\n"), news };
}
