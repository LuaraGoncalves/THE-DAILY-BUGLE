"""Conversa com o Redator-Chefe: interpreta a mensagem, busca notícias e guarda o histórico."""
from collections.abc import Callable

from sqlalchemy.orm import Session

from app.core.config import settings
from app.models import PrivateMessage
from app.services.chat.nlp import Intent, interpret
from app.services.news import service as news_service

MAX_NEWS_IN_REPLY = 8

NewsFetcher = Callable[[Intent], list[dict]]


def fetch_news_for(intent: Intent) -> list[dict]:
    if intent.action == "topic":
        return news_service.get_latest_news(intent.query)
    if intent.action == "search":
        return news_service.search_news(intent.query or "")
    return []


def format_reply(intent: Intent, news: list[dict]) -> str:
    """Monta a resposta. O frontend reconhece o formato `[Fonte] Título - URL` e vira link."""
    if intent.action == "reply":
        return intent.message
    if not news:
        return f"Não encontrei notícias sobre {intent.query} agora. Tente outro termo ou novamente mais tarde."
    lines = [f"[{n['site']}] {n['title']} - {n['url']}" for n in news[:MAX_NEWS_IN_REPLY]]
    return intent.message + "\n\n" + "\n\n".join(lines)


def answer(db: Session, owner: str, text: str, fetch: NewsFetcher = fetch_news_for) -> str:
    intent = interpret(text)
    reply = format_reply(intent, fetch(intent))
    db.add(PrivateMessage(owner=owner, user_message=text, bot_response=reply))
    db.commit()
    return reply


def history(db: Session, owner: str) -> list[PrivateMessage]:
    """Últimas mensagens do leitor, da mais antiga para a mais recente."""
    rows = (
        db.query(PrivateMessage)
        .filter_by(owner=owner)
        .order_by(PrivateMessage.id.desc())
        .limit(settings.chat_history_limit)
        .all()
    )
    return list(reversed(rows))


def clear_history(db: Session, owner: str) -> int:
    deleted = db.query(PrivateMessage).filter_by(owner=owner).delete()
    db.commit()
    return deleted
