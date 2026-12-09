from datetime import date

from app.services.comic import comic_number_for


def test_perguntas_do_dia_nao_trazem_respostas(client):
    data = client.get("/games/daily").json()
    assert set(data) == {"enigma", "logic", "quiz"}
    assert "answer" not in str(data)
    assert len(data["quiz"]["options"]) == 4


def test_quiz_mostra_gabarito(client):
    result = client.post("/games/check", json={"game_type": "quiz", "answer": "A"}).json()
    assert result["answer"] in "ABCD"
    assert result["correct"] == (result["answer"] == "A")


def test_revelar_resposta(client):
    result = client.post("/games/check", json={"game_type": "enigma", "reveal": True}).json()
    assert result["answer"]
    assert result["correct"] is False


def test_resposta_ignora_artigo_acento_e_pontuacao(client):
    official = client.post("/games/check", json={"game_type": "logic", "reveal": True}).json()["answer"]
    variant = official.upper().removeprefix("O ").removeprefix("A ") + "!"
    result = client.post("/games/check", json={"game_type": "logic", "answer": variant}).json()
    assert result["correct"] is True


def test_resposta_vazia(client):
    response = client.post("/games/check", json={"game_type": "logic", "answer": "  "})
    assert response.status_code == 400


def test_tipo_de_jogo_invalido(client):
    response = client.post("/games/check", json={"game_type": "xadrez", "answer": "x"})
    assert response.status_code == 422


def test_tirinha_pula_a_404():
    day = date.fromordinal(403)  # 403 % 1000 + 1 == 404
    assert comic_number_for(day, 1000) == 405
