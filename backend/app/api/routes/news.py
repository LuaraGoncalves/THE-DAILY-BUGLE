from fastapi import APIRouter, Query

from app.schemas.news import NewsItem
from app.services.news import service as news_service

router = APIRouter(prefix="/news", tags=["Notícias"])


@router.get("/carousel", response_model=list[NewsItem])
def carousel(tema: str = Query(default="geral")):
    """As 5 manchetes principais de uma editoria, para o carrossel da capa."""
    return news_service.get_latest_news(tema)[:5]


@router.get("/teletype", response_model=list[NewsItem])
def teletype(tema: str = Query(default="urgente")):
    """Últimas notícias para o teletipo e a faixa de plantão."""
    return news_service.get_latest_news(tema)


@router.get("/all", response_model=list[NewsItem])
def all_news():
    """Todas as editorias de uma vez, para a timeline."""
    return news_service.get_latest_news(None)


@router.get("/search", response_model=list[NewsItem])
def search(q: str = Query(min_length=2, max_length=100)):
    """Busca por termo livre no Google News."""
    return news_service.search_news(q, limit=30)
