import requests
from bs4 import BeautifulSoup
import pandas as pd
import time

# Cache simples em memória
news_cache = {
    "data": [],
    "timestamp": 0
}

# Duração do cache em segundos (5 minutos)
CACHE_DURATION = 300

def get_latest_news(filtro=None):
    global news_cache

    # Retornar cache se ainda válido
    if time.time() - news_cache["timestamp"] < CACHE_DURATION and news_cache["data"]:
        if filtro:
            return [n for n in news_cache["data"] if n["tema"] == filtro]
        return news_cache["data"]

    news_data = []

    # ========== G1 ==========
    try:
        url = "https://g1.globo.com/"
        r = requests.get(url)
        soup = BeautifulSoup(r.text, 'html.parser')
        headlines = soup.select("div.feed-post-body-title")[:5]
        for h in headlines:
            news_data.append({
                "site": "G1",
                "title": h.text.strip(),
                "url": url,
                "tema": "politica"  # Exemplo fixo – idealmente você classificaria melhor
            })
    except Exception as e:
        print("Erro G1:", e)

    # ========== CNN ==========
    try:
        url = "https://www.cnnbrasil.com.br/"
        r = requests.get(url)
        soup = BeautifulSoup(r.text, "html.parser")
        headlines = soup.select("h3.title a")[:5]
        for h in headlines:
            news_data.append({
                "site": "CNN Brasil",
                "title": h.text.strip(),
                "url": h["href"],
                "tema": "politica"
            })
    except Exception as e:
        print("Erro CNN:", e)

    # ========== BBC ==========
    try:
        url = "https://www.bbc.com/portuguese"
        r = requests.get(url)
        soup = BeautifulSoup(r.text, "html.parser")
        headlines = soup.select("a.bbc-1w7jokc")[:5]
        for h in headlines:
            news_data.append({
                "site": "BBC Brasil",
                "title": h.text.strip(),
                "url": "https://www.bbc.com" + h["href"],
                "tema": "tecnologia"
            })
    except Exception as e:
        print("Erro BBC:", e)

    # ========== UOL ==========
    try:
        url = "https://www.uol.com.br/"
        r = requests.get(url)
        soup = BeautifulSoup(r.text, "html.parser")
        headlines = soup.select("a.thumb-border")[:5]
        for h in headlines:
            news_data.append({
                "site": "UOL",
                "title": h.text.strip(),
                "url": h["href"],
                "tema": "esportes"
            })
    except Exception as e:
        print("Erro UOL:", e)

    # ========== Estadão ==========
    try:
        url = "https://www.estadao.com.br/"
        r = requests.get(url)
        soup = BeautifulSoup(r.text, "html.parser")
        headlines = soup.select("a.link-title")[:5]
        for h in headlines:
            news_data.append({
                "site": "Estadão",
                "title": h.text.strip(),
                "url": h["href"],
                "tema": "politica"
            })
    except Exception as e:
        print("Erro Estadão:", e)

    # Atualiza cache
    news_cache["data"] = news_data
    news_cache["timestamp"] = time.time()

    if filtro:
        return [n for n in news_data if n["tema"] == filtro]
    return news_data
