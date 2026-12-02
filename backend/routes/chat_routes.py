import hashlib
import os
import secrets
from fastapi import APIRouter, Depends, Request, Response
from pydantic import BaseModel, Field
from sqlalchemy.orm import Session
from database import get_db
from models.private_message import PrivateMessage
from bot.nlp import simple_nlp_response
from scraper import get_latest_news, search_news_by_term

router = APIRouter(tags=["Chat"])
COOKIE = "bugle_chat"


class ChatRequest(BaseModel):
    message: str = Field(min_length=1, max_length=200)


def owner(request: Request):
    token = request.cookies.get(COOKIE, "")
    if len(token) != 43:
        return None
    return hashlib.sha256(token.encode()).hexdigest()


@router.post("/chat")
def chat_endpoint(data: ChatRequest, request: Request, response: Response, db: Session = Depends(get_db)):
    owner_id = owner(request)
    if not owner_id:
        token = secrets.token_urlsafe(32)
        owner_id = hashlib.sha256(token.encode()).hexdigest()
        production = os.getenv("APP_ENV") == "production"
        response.set_cookie(COOKIE, token, httponly=True, secure=production, samesite="none" if production else "lax", max_age=30 * 86400)
    message, action, category = simple_nlp_response(data.message.strip())
    if action in {"scrape_news", "search_news"}:
        news = get_latest_news(filtro=category) if action == "scrape_news" else search_news_by_term(category)
        if news:
            message += "\n\n" + "\n\n".join(f"[{n['site']}] {n['title']} - {n['url']}" for n in news[:8])
        else:
            message = f"Não encontrei notícias sobre {category} agora. Tente outro termo ou novamente mais tarde."
    db.add(PrivateMessage(owner=owner_id, user_message=data.message, bot_response=message))
    db.commit()
    return {"response": message}


@router.get("/history")
def get_history(request: Request, db: Session = Depends(get_db)):
    owner_id = owner(request)
    if not owner_id:
        return []
    rows = db.query(PrivateMessage).filter_by(owner=owner_id).order_by(PrivateMessage.id.desc()).limit(10).all()
    return [
        {"id": row.id, "user_message": row.user_message, "bot_response": row.bot_response}
        for row in reversed(rows)
    ]


@router.delete("/history")
def clear_history(request: Request, db: Session = Depends(get_db)):
    owner_id = owner(request)
    deleted = db.query(PrivateMessage).filter_by(owner=owner_id).delete() if owner_id else 0
    db.commit()
    return {"message": "Seu histórico foi apagado.", "deleted": deleted}
