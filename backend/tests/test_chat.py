import pytest

from app.services.chat.nlp import interpret


@pytest.mark.parametrize(
    ("text", "action", "query"),
    [
        ("Olá", "reply", None),
        ("ajuda", "reply", None),
        ("notícias", "reply", None),
        ("quero saber de futebol", "topic", "esportes"),
        ("me fale do dólar hoje", "topic", "economia"),
        ("notícias sobre inteligência artificial", "search", "inteligencia artificial"),
        ("Copa do Brasil", "topic", "geral"),
        ("eclipse solar", "search", "eclipse solar"),
    ],
)
def test_interpretacao(text, action, query):
    intent = interpret(text)
    assert intent.action == action
    assert intent.query == query


def test_chat_devolve_noticias_e_salva_historico(client, fake_news):
    response = client.post("/chat", json={"message": "economia"})
    assert response.status_code == 200
    assert "[Fonte A] Manchete um - https://a.test/1" in response.json()["response"]
    assert "bugle_chat" in response.cookies

    history = client.get("/history").json()
    assert [h["user_message"] for h in history] == ["economia"]


def test_historico_e_por_navegador(client):
    client.post("/chat", json={"message": "oi"})
    client.cookies.clear()
    assert client.get("/history").json() == []


def test_limpar_historico(client):
    client.post("/chat", json={"message": "oi"})
    assert client.delete("/history").json()["deleted"] == 1
    assert client.get("/history").json() == []


def test_mensagem_muito_longa(client):
    assert client.post("/chat", json={"message": "x" * 201}).status_code == 422
