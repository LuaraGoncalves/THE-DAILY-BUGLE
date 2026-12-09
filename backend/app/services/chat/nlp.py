"""Interpretação simples das mensagens do leitor, baseada em palavras-chave."""
from dataclasses import dataclass
from typing import Literal

from app.services.chat.keywords import KEYWORD_CATEGORIES
from app.services.text import normalize_text

HELP_TEXT = (
    "Posso buscar notícias para você. Tente pedir por: geral, urgente, política, "
    "economia, tecnologia ou esportes — ou escreva “notícias sobre” qualquer assunto."
)

GREETINGS = {"oi", "ola", "bom dia", "boa tarde", "boa noite", "e ai", "opa"}
HELP_WORDS = {"ajuda", "help", "opcoes"}
NEWS_WORDS = {"noticia", "noticias", "news"}
SEARCH_PREFIXES = tuple(
    f"{verb}{noun} {prep} "
    for verb in ("", "buscar ", "busque ", "procure ", "quero ", "me de ", "mostre ")
    for noun in ("noticias", "noticia")
    for prep in ("sobre", "de", "do", "da")
)

Action = Literal["reply", "topic", "search"]


@dataclass(frozen=True)
class Intent:
    """O que o bot entendeu: só responder, buscar uma editoria ou buscar um termo."""

    action: Action
    message: str
    query: str | None = None


def _topic_scores(words: set[str]) -> dict[str, int]:
    scores = {}
    for category, keywords in KEYWORD_CATEGORIES.items():
        score = 0
        for keyword in keywords:
            keyword_words = set(normalize_text(keyword).split())
            if keyword_words and keyword_words.issubset(words):
                score += len(keyword_words)  # expressões com mais palavras pesam mais
        scores[category] = score
    return scores


def interpret(user_input: str) -> Intent:
    text = normalize_text(user_input)
    words = set(text.split())

    if not text:
        return Intent("reply", "Digite um tema para eu procurar notícias.")

    if text in GREETINGS:
        return Intent("reply", f"Olá! {HELP_TEXT}")

    if words & HELP_WORDS:
        return Intent("reply", HELP_TEXT)

    # Pedido explícito ("notícias sobre X") preserva o termo completo
    for prefix in SEARCH_PREFIXES:
        if text.startswith(prefix) and text[len(prefix):].strip():
            term = text[len(prefix):].strip()
            return Intent("search", f"Buscando notícias sobre {term}...", term)

    scores = _topic_scores(words)
    best = max(scores, key=scores.get)
    if scores[best] > 0:
        return Intent("topic", f"Buscando notícias sobre {best}...", best)

    if words <= NEWS_WORDS:
        return Intent("reply", f"Sobre qual tema você gostaria de ver as notícias? {HELP_TEXT}")

    return Intent("search", f"Buscando notícias recentes sobre {text}...", text)
