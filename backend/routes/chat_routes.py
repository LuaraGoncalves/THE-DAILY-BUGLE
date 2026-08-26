from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from pydantic import BaseModel
from database import get_db
from models.message import MessageModel
from bot.nlp import simple_nlp_response
from scraper import get_latest_news

router = APIRouter(tags=["Chat"])

class ChatRequest(BaseModel):
    message: str

class ChatResponse(BaseModel):
    response: str

@router.post("/chat", response_model=ChatResponse)
def chat_endpoint(request: ChatRequest, db: Session = Depends(get_db)):
    user_input = request.message
    response, action, category = simple_nlp_response(user_input)

    if action == "scrape_news":
        news = get_latest_news(filtro=category)
        if news:
            news_response = "\n\n".join([f"[{n['site']}] {n['title']} - {n['url']}" for n in news])
            response = f"{response}\n\n{news_response}"
        else:
            response = f"Não encontrei notícias recentes sobre {category}."
    
    elif action == "clarify_news":
        pass  # A resposta já está definida como a pergunta

    # Salvar no banco
    db_msg = MessageModel(user_message=user_input, bot_response=response)
    db.add(db_msg)
    db.commit()
    db.refresh(db_msg)

    return {"response": response}

@router.get("/history")
def get_history(db: Session = Depends(get_db)):
    messages = db.query(MessageModel).order_by(MessageModel.id.desc()).limit(10).all()
    return messages

@router.delete("/history")
def clear_history(db: Session = Depends(get_db)):
    deleted = db.query(MessageModel).delete()
    db.commit()
    return {"message": "Histórico limpo com sucesso.", "deleted": deleted}
