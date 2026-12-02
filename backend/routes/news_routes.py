from fastapi import APIRouter, Query
from scraper import get_latest_news, search_news_by_term

router = APIRouter(prefix="/news", tags=["News"])

@router.get("/carousel")
def get_news_carousel(tema: str = Query(default="geral")):
    """
    Retorna notícias para exibir no carrossel principal.
    Aqui usamos 'geral' ou pode ser qualquer tema como 'tecnologia', 'política', etc.
    """
    news = get_latest_news(filtro=tema)
    # Devolve apenas as 5 mais relevantes para o carrossel.
    return news[:5] if news else []

@router.get("/teletype")
def get_news_teletype(tema: str = Query(default="urgente")):
    """
    Retorna as últimas notícias ou 'breaking news' para o feed lateral estilo teletipo.
    """
    news = get_latest_news(filtro=tema)
    return news if news else []

@router.get("/all")
def get_all_news():
    """
    Rota pesada para a Timeline. Varre TODOS OS SCRAPERS (todas as editorias) simultaneamente.
    Pode retornar centenas de itens de uma só vez para preencher o feed estilo Twitter.
    """
    news = get_latest_news(filtro=None)
    return news if news else []

@router.get("/search")
def search_news(q: str = Query(min_length=2, max_length=100)):
    """Busca notícias recentes por termo livre (Google News RSS)."""
    return search_news_by_term(q, limit=30)
