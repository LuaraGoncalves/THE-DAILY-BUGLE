"""Coleta de manchetes: raspagem de HTML dos portais e RSS do Google News.

Este módulo só sabe *buscar* dados. Cache e regras de seleção ficam em `service.py`.
"""
import xml.etree.ElementTree as ET
from urllib.parse import quote_plus, urljoin

import requests
from bs4 import BeautifulSoup

from app.core.logging import logger
from app.services.news.sources import Source

HEADERS = {
    "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120 Safari/537.36",
    "Accept-Language": "pt-BR,pt;q=0.9,en;q=0.8",
}
TIMEOUT = 10
MAX_PER_SOURCE = 30


def _clean_title(text: str) -> str:
    return " ".join(text.split())


def parse_headlines(html: str, source: Source, topic: str) -> list[dict]:
    """Extrai manchetes de uma página HTML usando o seletor CSS da fonte."""
    soup = BeautifulSoup(html, "html.parser")
    items = []
    for link in soup.select(source.selector)[:MAX_PER_SOURCE]:
        title = _clean_title(link.get_text(" "))
        href = link.get("href")
        if title and href:
            items.append({"site": source.site, "title": title, "url": urljoin(source.url, href), "tema": topic})
    return items


def scrape_source(source: Source, topic: str) -> list[dict]:
    try:
        response = requests.get(source.url, headers=HEADERS, timeout=TIMEOUT)
        response.raise_for_status()
    except requests.RequestException as exc:
        logger.warning(f"Falha ao raspar {source.url}: {exc}")
        return []
    try:
        return parse_headlines(response.text, source, topic)
    except Exception as exc:  # HTML inesperado não pode derrubar a busca inteira
        logger.warning(f"Falha ao interpretar {source.url}: {exc}")
        return []


def parse_rss(xml_bytes: bytes, limit: int) -> list[dict]:
    root = ET.fromstring(xml_bytes)
    results = []
    for item in root.findall("./channel/item")[:limit]:
        title = (item.findtext("title") or "").strip()
        link = (item.findtext("link") or "").strip()
        source_tag = item.find("source")
        site = source_tag.text.strip() if source_tag is not None and source_tag.text else "Google News"
        if title and link:
            results.append({
                "site": site,
                "title": title,
                "url": link,
                "tema": "busca",
                "published_at": (item.findtext("pubDate") or "").strip(),
            })
    return results


def fetch_google_news(term: str, limit: int) -> list[dict]:
    url = f"https://news.google.com/rss/search?q={quote_plus(term)}&hl=pt-BR&gl=BR&ceid=BR:pt-419"
    try:
        response = requests.get(url, headers=HEADERS, timeout=TIMEOUT)
        response.raise_for_status()
        return parse_rss(response.content, limit)
    except (requests.RequestException, ET.ParseError) as exc:
        logger.warning(f"Falha ao buscar '{term}' no Google News: {exc}")
        return []
