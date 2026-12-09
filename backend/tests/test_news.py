from app.services.cache import TTLCache
from app.services.news import service
from app.services.news.scraper import parse_headlines, parse_rss
from app.services.news.sources import Source


def test_cache_expira_por_chave():
    now = [0.0]
    cache = TTLCache(10, clock=lambda: now[0])
    cache.set("a", 1)
    now[0] = 5
    cache.set("b", 2)
    now[0] = 11
    assert cache.get("a") is None  # expirou
    assert cache.get("b") == 2  # a chave "b" tem seu próprio prazo


def test_remove_duplicadas_pelo_titulo():
    items = [{"title": "Igual"}, {"title": " igual "}, {"title": "Outra"}]
    assert [i["title"] for i in service.unique_news(items)] == ["Igual", "Outra"]


def test_extrai_manchetes_e_completa_url():
    html = '<a class="n" href="/materia/1">  Título\n com   espaços </a><a class="n" href="">vazio</a>'
    source = Source("Teste", "https://site.test/secao/", "a.n")
    assert parse_headlines(html, source, "geral") == [
        {"site": "Teste", "title": "Título com espaços", "url": "https://site.test/materia/1", "tema": "geral"}
    ]


def test_le_rss_do_google_news():
    xml = """<rss><channel><item><title>Notícia</title><link>https://x.test</link>
    <source>Jornal</source><pubDate>Mon, 01 Dec 2026 10:00:00 GMT</pubDate></item></channel></rss>""".encode()
    assert parse_rss(xml, limit=5)[0]["site"] == "Jornal"


def test_editoria_desconhecida_usa_geral(monkeypatch):
    calls = []
    monkeypatch.setattr(service.scraper, "scrape_source", lambda source, topic: calls.append(topic) or [])
    service.cache.clear()
    service.get_latest_news("astrologia")
    assert set(calls) == {"geral"}


def test_rotas_de_noticias(client):
    assert len(client.get("/news/carousel").json()) == 2
    assert client.get("/news/search?q=a").status_code == 422
    assert client.get("/news/search?q=brasil").json()[0]["title"] == "Manchete um"
