from fastapi import APIRouter, Depends, Request, Response
from sqlalchemy.orm import Session

from app.api.deps import ensure_chat_owner, read_chat_owner
from app.core.database import get_db
from app.schemas.chat import ChatRequest, ChatResponse, ClearHistoryResponse, HistoryItem
from app.services.chat import service as chat_service

router = APIRouter(tags=["Chat"])


@router.post("/chat", response_model=ChatResponse)
def chat(payload: ChatRequest, request: Request, response: Response, db: Session = Depends(get_db)):
    owner = ensure_chat_owner(request, response)
    return {"response": chat_service.answer(db, owner, payload.message.strip())}


@router.get("/history", response_model=list[HistoryItem])
def get_history(request: Request, db: Session = Depends(get_db)):
    owner = read_chat_owner(request)
    return chat_service.history(db, owner) if owner else []


@router.delete("/history", response_model=ClearHistoryResponse)
def clear_history(request: Request, db: Session = Depends(get_db)):
    owner = read_chat_owner(request)
    deleted = chat_service.clear_history(db, owner) if owner else 0
    return {"message": "Seu histórico foi apagado.", "deleted": deleted}
