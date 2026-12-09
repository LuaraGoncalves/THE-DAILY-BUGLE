"""Fontes de notícias por editoria. Para adicionar um site, basta incluir uma entrada aqui."""
from dataclasses import dataclass


@dataclass(frozen=True)
class Source:
    site: str
    url: str
    selector: str


SOURCES: dict[str, list[Source]] = {
    "politica": [
        Source("G1 Política", "https://g1.globo.com/politica/", "a.feed-post-link"),
    ],
    "tecnologia": [
        Source("G1 Tecnologia", "https://g1.globo.com/tecnologia/", "a.feed-post-link"),
    ],
    "economia": [
        Source("G1 Economia", "https://g1.globo.com/economia/", "a.feed-post-link"),
        Source("UOL Economia", "https://economia.uol.com.br/", "a.hyperlink"),
        Source("CNN Economia", "https://www.cnnbrasil.com.br/economia/", "a.home__list__item"),
    ],
    "esportes": [
        Source("GE Esportes", "https://ge.globo.com/", "a.feed-post-link"),
    ],
    "geral": [
        Source("G1 Brasil", "https://g1.globo.com/brasil/", "a.feed-post-link"),
        Source("G1 Mundo", "https://g1.globo.com/mundo/", "a.feed-post-link"),
        Source("UOL", "https://noticias.uol.com.br/", "a.hyperlink"),
        Source("CNN Brasil", "https://www.cnnbrasil.com.br/nacional/", "a.home__list__item"),
        Source("BBC Brasil", "https://www.bbc.com/portuguese", "a.bbc-uk8dsi"),
    ],
    "urgente": [
        Source("G1 (Últimas)", "https://g1.globo.com/ultimas-noticias/", "a.feed-post-link"),
        Source("UOL Últimas", "https://noticias.uol.com.br/ultimas/", "div.thumbnails-item a"),
        Source("CNN Últimas", "https://www.cnnbrasil.com.br/ultimas-noticias/", "a.home__list__item"),
    ],
}

DEFAULT_TOPIC = "geral"
TOPICS = tuple(SOURCES)
