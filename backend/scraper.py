import requests
from bs4 import BeautifulSoup
import pandas as pd

def get_latest_news():
    url = "https://g1.globo.com/"
    response = requests.get(url)
    soup = BeautifulSoup(response.text, 'html.parser')

    titles = [h2.text for h2 in soup.select("div.feed-post-body-title")[:5]]
    return titles
 
 
    # CNN Brasil
    try:
        url_cnn = "https://www.cnnbrasil.com.br/"
        response = requests.get(url_cnn)
        soup = BeautifulSoup(response.text, "html.parser")
        headlines = soup.select("h3.title a")
        for item in headlines[:5]:
            news_data.append({
                "site": "CNN Brasil",
                "title": item.text.strip(),
                "url": item["href"]
            })
    except Exception as e:
        print("Erro ao acessar CNN:", e)

    # BBC Brasil
    try:
        url_bbc = "https://www.bbc.com/portuguese"
        response = requests.get(url_bbc)
        soup = BeautifulSoup(response.text, "html.parser")
        headlines = soup.select("a.bbc-1w7jokc")  # ou ajuste para classe certa
        for item in headlines[:5]:
            news_data.append({
                "site": "BBC Brasil",
                "title": item.text.strip(),
                "url": "https://www.bbc.com" + item["href"]
            })
    except Exception as e:
        print("Erro ao acessar BBC:", e)

    # UOL
    try:
        url_uol = "https://www.uol.com.br/"
        response = requests.get(url_uol)
        soup = BeautifulSoup(response.text, "html.parser")
        headlines = soup.select("a.thumb-border")  # ou ajuste
        for item in headlines[:5]:
            news_data.append({
                "site": "UOL",
                "title": item.text.strip(),
                "url": item["href"]
            })
    except Exception as e:
        print("Erro ao acessar UOL:", e)

    # Estadão
    try:
        url_estadao = "https://www.estadao.com.br/"
        response = requests.get(url_estadao)
        soup = BeautifulSoup(response.text, "html.parser")
        headlines = soup.select("a.link-title")  # ajuste se necessário
        for item in headlines[:5]:
            news_data.append({
                "site": "Estadão",
                "title": item.text.strip(),
                "url": item["href"]
            })
    except Exception as e:
        print("Erro ao acessar Estadão:", e)

    return news_data