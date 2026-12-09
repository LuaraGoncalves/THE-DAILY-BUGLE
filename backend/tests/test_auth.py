import pytest

from app.core.errors import ServiceError
from app.services.verification import VerificationStore

USER = {"nome": "Ana Leitora", "email": "Ana@Exemplo.com", "senha": "segredo123"}


def register_and_verify(client, sent_codes):
    assert client.post("/register", json=USER).status_code == 200
    code = sent_codes["ana@exemplo.com"]
    return client.post("/verify", json={"email": "ana@exemplo.com", "code": code})


def test_cadastro_completo_e_login(client, sent_codes):
    response = register_and_verify(client, sent_codes)
    assert response.status_code == 200
    assert response.json()["user"] == {"name": "Ana Leitora", "email": "ana@exemplo.com", "is_subscriber": False}

    login = client.post("/login", json={"email": "ANA@exemplo.com", "senha": "segredo123"})
    assert login.status_code == 200
    assert login.json()["user"]["email"] == "ana@exemplo.com"


def test_login_com_senha_errada(client, sent_codes):
    register_and_verify(client, sent_codes)
    response = client.post("/login", json={"email": "ana@exemplo.com", "senha": "errada"})
    assert response.status_code == 400
    assert response.json()["detail"] == "Credenciais inválidas."


def test_email_duplicado(client, sent_codes):
    register_and_verify(client, sent_codes)
    response = client.post("/register", json=USER)
    assert response.status_code == 400
    assert response.json()["detail"] == "Email já cadastrado."


def test_email_invalido(client):
    response = client.post("/register", json={**USER, "email": "sem-arroba"})
    assert response.status_code == 422


def test_codigo_errado(client, sent_codes):
    client.post("/register", json=USER)
    response = client.post("/verify", json={"email": "ana@exemplo.com", "code": "000000" if sent_codes["ana@exemplo.com"] != "000000" else "111111"})
    assert response.status_code == 400
    assert response.json()["detail"] == "Código inválido."


def test_codigo_expira():
    now = [1000.0]
    store = VerificationStore(ttl_seconds=60, clock=lambda: now[0])
    code = store.start("a@b.com", "A", "hash")
    now[0] += 61
    with pytest.raises(ServiceError, match="expirado"):
        store.confirm("a@b.com", code)


def test_limite_de_tentativas():
    store = VerificationStore(max_attempts=3)
    store.start("a@b.com", "A", "hash")
    for _ in range(2):
        with pytest.raises(ServiceError, match="inválido"):
            store.confirm("a@b.com", "xxxxxx")
    with pytest.raises(ServiceError, match="Muitas tentativas"):
        store.confirm("a@b.com", "xxxxxx")
    with pytest.raises(ServiceError, match="Nenhum registro"):
        store.confirm("a@b.com", "xxxxxx")
