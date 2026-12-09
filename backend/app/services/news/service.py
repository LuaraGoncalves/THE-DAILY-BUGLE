"""Regras de negócio das notícias: escolha das fontes, cache e remoção de duplicatas."""
from concurrent.futures import ThreadPoolExecutor

from app.core.config import settings
from app.services.cache import TTLCache
from app.services.news import scraper
from app.services.news.sources import DEFAULT_TOPIC, SOURCES

cache = TTLCache(settings.news_cache_seconds)


def unique_news(items: list[dict]) -> list[dict]:
    seen: set[str] = set()
    result = []
    for item in items:
        key = item["title"].strip().lower()
        if key not in seen:
            seen.add(key)
            result.append(item)
    return result


def _sources_for(topic: str | None):
    if topic is None:
        return [(source, name) for name, sources in SOURCES.items() for source in sources]
    name = topic if topic in SOURCES else DEFAULT_TOPIC
    return [(source, name) for source in SOURCES[name]]


def get_latest_news(topic: str | None = None) -> list[dict]:
    """Manchetes de uma editoria (ou de todas, quando `topic` é None)."""
    key = f"topic:{topic or 'all'}"
    cached = cache.get(key)
    if cached is not None:
        return cached

    targets = _sources_for(topic)
    with ThreadPoolExecutor(max_workers=10) as pool:
        batches = pool.map(lambda target: scraper.scrape_source(*target), targets)
    news = unique_news([item for batch in batches for item in batch])

    if news:  # resultados vazios não vão para o cache, para tentar de novo na próxima chamada
        cache.set(key, news)
    return news


def search_news(term: str, limit: int = 8) -> list[dict]:
    """Notícias recentes sobre um termo livre (pessoa, cidade, empresa…)."""
    cleaned = " ".join(str(term).split())
    if not cleaned:
        return []

    key = f"search:{cleaned.lower()}:{limit}"
    cached = cache.get(key)
    if cached is not None:
        return cached

    news = unique_news(scraper.fetch_google_news(cleaned, limit))
    if news:
        cache.set(key, news)
    return news
