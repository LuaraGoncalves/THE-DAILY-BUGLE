import requests
from bs4 import BeautifulSoup
import time
from concurrent.futures import ThreadPoolExecutor
from urllib.parse import quote_plus
import xml.etree.ElementTree as ET

HEADERS = {
    "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120 Safari/537.36",
    "Accept-Language": "pt-BR,pt;q=0.9,en;q=0.8"
}

# Cache simples em memória: cada chave guarda (timestamp, dados)
news_cache = {"data": {}}
CACHE_DURATION = 300  # 5 minutos

# Configuração centralizada para os scrapers
SCRAPER_CONFIG = {
    "politica": [
        {"site": "G1 Política", "url": "https://g1.globo.com/politica/", "selector": "a.feed-post-link"},
    ],
    "tecnologia": [
        {"site": "G1 Tecnologia", "url": "https://g1.globo.com/tecnologia/", "selector": "a.feed-post-link"},
    ],
    "economia": [
        {"site": "G1 Economia", "url": "https://g1.globo.com/economia/", "selector": "a.feed-post-link"},
        {"site": "UOL Economia", "url": "https://economia.uol.com.br/", "selector": "a.hyperlink"},
        {"site": "CNN Economia", "url": "https://www.cnnbrasil.com.br/economia/", "selector": "a.home__list__item"},
    ],
    "esportes": [
        {"site": "GE Esportes", "url": "https://ge.globo.com/", "selector": "a.feed-post-link"},
    ],
    "geral": [
        {"site": "G1 Brasil", "url": "https://g1.globo.com/brasil/", "selector": "a.feed-post-link"},
        {"site": "G1 Mundo", "url": "https://g1.globo.com/mundo/", "selector": "a.feed-post-link"},
        {"site": "UOL", "url": "https://noticias.uol.com.br/", "selector": "a.hyperlink"},
        {"site": "CNN Brasil", "url": "https://www.cnnbrasil.com.br/nacional/", "selector": "a.home__list__item"},
        {"site": "BBC Brasil", "url": "https://www.bbc.com/portuguese", "selector": "a.bbc-uk8dsi"},
    ],
    "urgente": [
        {"site": "G1 (Últimas)", "url": "https://g1.globo.com/ultimas-noticias/", "selector": "a.feed-post-link"},
        {"site": "UOL Últimas", "url": "https://noticias.uol.com.br/ultimas/", "selector": "div.thumbnails-item a"},
        {"site": "CNN Últimas", "url": "https://www.cnnbrasil.com.br/ultimas-noticias/", "selector": "a.home__list__item"},
    ]
}

def _scrape_site(config, tema):
    """Função auxiliar para raspar um único site."""
    try:
        response = requests.get(config["url"], headers=HEADERS, timeout=10)
        response.raise_for_status()
        soup = BeautifulSoup(response.text, 'html.parser')
        # Pega todas as que encontrar e limita em 30 por fonte para não exagerar demais
        headlines = soup.select(config["selector"])[:30]
        
        news_list = []
        for h in headlines:
            title = h.text.strip()
            url = h.get("href")
            if title and url:
                # Limpa quebras de linha que o UOL e outros as vezes trazem nos títulos
                title = title.replace('\n', ' ').replace('\r', '').strip()
                # Remove múltiplos espaços
                title = ' '.join(title.split())
                
                # Garante que a URL seja absoluta
                if not url.startswith("http"):
                    base_url = "https://g1.globo.com" if "g1" in config["url"] or "ge" in config["url"] else \
                               "https://www.uol.com.br" if "uol" in config["url"] else \
                               "https://www.cnnbrasil.com.br" if "cnn" in config["url"] else \
                               "https://www.bbc.com"
                    url = requests.compat.urljoin(base_url, url)

                news_list.append({
                    "site": config["site"],
                    "title": title,
                    "url": url,
                    "tema": tema
                })
        return news_list
    except requests.RequestException as e:
        print(f"Erro ao raspar {config['url']}: {e}")
        return []
    except Exception as e:
        print(f"Erro inesperado ao processar {config['url']}: {e}")
        return []

def _cache_get(key):
    entry = news_cache["data"].get(key)
    if entry and time.time() - entry[0] < CACHE_DURATION:
        return entry[1]
    return None

def _cache_set(key, value):
    news_cache["data"][key] = (time.time(), value)

def _unique_news(news_items):
    unique_news = []
    seen = set()
    for item in news_items:
        key = (item.get("title", "").strip().lower(), item.get("url", "").strip())
        if key not in seen:
            seen.add(key)
            unique_news.append(item)
    return unique_news

def get_latest_news(filtro=None):
    """
    Busca as últimas notícias com base em um filtro de categoria.
    Se nenhum filtro for fornecido, busca de todas as categorias.
    """
    # Chave de cache baseada no filtro
    cache_key = filtro if filtro else "all"

    cached = _cache_get(cache_key)
    if cached is not None:
        return cached

    sites_to_scrape = []
    
    # Se o filtro não for encontrado, cai no "geral" por padrão (fallback)
    if filtro and filtro in SCRAPER_CONFIG:
        sites_to_scrape.extend([(config, filtro) for config in SCRAPER_CONFIG[filtro]])
    elif filtro and filtro not in SCRAPER_CONFIG:
        sites_to_scrape.extend([(config, "geral") for config in SCRAPER_CONFIG["geral"]])
    elif not filtro: # Se não houver filtro, pega de todas as categorias
        for tema, configs in SCRAPER_CONFIG.items():
            sites_to_scrape.extend([(config, tema) for config in configs])

    all_news = []
    with ThreadPoolExecutor(max_workers=10) as executor:
        future_to_scrape = {executor.submit(_scrape_site, config, tema): (config, tema) for config, tema in sites_to_scrape}
        for future in future_to_scrape:
            try:
                news_data = future.result()
                all_news.extend(news_data)
            except Exception as exc:
                print(f'A raspagem gerou uma exceção: {exc}')

    unique_news = _unique_news(all_news)

    # Só guarda no cache quando algo foi encontrado, para tentar de novo se as fontes falharem
    if unique_news:
        _cache_set(cache_key, unique_news)

    return unique_news

def search_news_by_term(term, limit=8):
    """
    Busca notícias recentes por um termo livre, como o nome de uma pessoa,
    cidade, empresa ou assunto específico.
    """
    cleaned_term = " ".join(str(term).split())
    if not cleaned_term:
        return []

    cache_key = f"search:{cleaned_term.lower()}"

    cached = _cache_get(cache_key)
    if cached is not None:
        return cached

    encoded_term = quote_plus(cleaned_term)
    url = f"https://news.google.com/rss/search?q={encoded_term}&hl=pt-BR&gl=BR&ceid=BR:pt-419"

    try:
        response = requests.get(url, headers=HEADERS, timeout=10)
        response.raise_for_status()
        results = []
        root = ET.fromstring(response.content)

        for item in root.findall("./channel/item")[:limit]:
            title = item.findtext("title", default="").strip()
            link = item.findtext("link", default="").strip()
            source_tag = item.find("source")
            source = source_tag.text.strip() if source_tag is not None and source_tag.text else "Google News"
            published_at = item.findtext("pubDate", default="").strip()

            if title and link:
                results.append({
                    "site": source,
                    "title": title,
                    "url": link,
                    "tema": "busca",
                    "published_at": published_at
                })

        unique_results = _unique_news(results)
        if unique_results:
            _cache_set(cache_key, unique_results)
        return unique_results
    except requests.RequestException as e:
        print(f"Erro ao buscar notícias por termo '{cleaned_term}': {e}")
        return []
    except Exception as e:
        print(f"Erro inesperado ao buscar notícias por termo '{cleaned_term}': {e}")
        return []
