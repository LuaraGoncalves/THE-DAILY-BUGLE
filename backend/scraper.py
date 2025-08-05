import requests
from bs4 import BeautifulSoup
import pandas as pd

def get_latest_news():
    url = "https://g1.globo.com/"
    response = requests.get(url)
    soup = BeautifulSoup(response.text, 'html.parser')

    titles = [h2.text for h2 in soup.select("div.feed-post-body-title")[:5]]
    return titles
