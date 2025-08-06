import requests
from bs4 import BeautifulSoup
import time
from concurrent.futures import ThreadPoolExecutor

# Cache simples em memória
news_cache = {
    "data": {},
    "timestamp": 0
}
CACHE_DURATION = 300  # 5 minutos

# Configuração centralizada para os scrapers
SCRAPER_CONFIG = {
    "politica": [
        {"site": "G1", "url": "https://g1.globo.com/politica/", "selector": "a.feed-post-link"},
        {"site": "UOL", "url": "https://noticias.uol.com.br/politica/", "selector": "div.collection__item h3 a"},
    ],
    "tecnologia": [
        {"site": "G1", "url": "https://g1.globo.com/tecnologia/", "selector": "a.feed-post-link"},
        {"site": "UOL Tilt", "url": "https://www.uol.com.br/tilt/", "selector": "div.collection__item h3 a"},
    ],
    "esportes": [
        {"site": "GE", "url": "https://ge.globo.com/", "selector": "a.feed-post-link"},
        {"site": "UOL Esporte", "url": "https://www.uol.com.br/esporte/", "selector": "div.collection__item h3 a"},
    ]
}

def _scrape_site(config, tema):
    """Função auxiliar para raspar um único site."""
    headers = {
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36"
    }
    try:
        response = requests.get(config["url"], headers=headers, timeout=10)
        response.raise_for_status()
        soup = BeautifulSoup(response.text, 'html.parser')
        headlines = soup.select(config["selector"])[:5]
        
        news_list = []
        for h in headlines:
            title = h.text.strip()
            url = h.get("href")
            if title and url:
                # Garante que a URL seja absoluta
                if not url.startswith("http"):
                    base_url = "https://g1.globo.com" if "g1" in config["url"] or "ge" in config["url"] else "https://www.uol.com.br"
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

def get_latest_news(filtro=None):
    """
    Busca as últimas notícias com base em um filtro de categoria.
    Se nenhum filtro for fornecido, busca de todas as categorias.
    """
    global news_cache
    current_time = time.time()

    # Chave de cache baseada no filtro
    cache_key = filtro if filtro else "all"

    # Verifica o cache
    if cache_key in news_cache["data"] and current_time - news_cache.get("timestamp", 0) < CACHE_DURATION:
        print(f"Retornando notícias do cache para o filtro: '{cache_key}'")
        return news_cache["data"][cache_key]

    print(f"Buscando novas notícias para o filtro: '{cache_key}'")
    
    sites_to_scrape = []
    if filtro and filtro in SCRAPER_CONFIG:
        sites_to_scrape.extend([(config, filtro) for config in SCRAPER_CONFIG[filtro]])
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

    # Atualiza o cache
    news_cache["data"][cache_key] = all_news
    news_cache["timestamp"] = current_time

    return all_news
