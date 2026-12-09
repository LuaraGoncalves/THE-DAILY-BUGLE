"""Fixtures compartilhadas: banco SQLite em memória e cliente HTTP sem acesso à internet."""
import os

os.environ.setdefault("LOG_DIR", os.path.join(os.path.dirname(__file__), ".logs"))

import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool

import app.models  # noqa: F401  (registra as tabelas)
from app.core.database import Base, get_db
from app.data.seed import seed_games
from app.main import create_app
from app.services import email, games
from app.services.news import service as news_service
from app.services.verification import verification_store


@pytest.fixture
def db_session():
    engine = create_engine("sqlite://", connect_args={"check_same_thread": False}, poolclass=StaticPool)
    Base.metadata.create_all(engine)
    session = sessionmaker(bind=engine, autoflush=False)()
    seed_games(session)
    games.reset_cache()
    yield session
    session.close()
    engine.dispose()


@pytest.fixture
def sent_codes(monkeypatch):
    """Captura os códigos de verificação em vez de enviar e-mails."""
    codes: dict[str, str] = {}

    def fake_send(to_email: str, code: str) -> bool:
        codes[to_email] = code
        return True

    monkeypatch.setattr(email, "send_verification_code", fake_send)
    return codes


@pytest.fixture
def fake_news(monkeypatch):
    """Substitui a coleta real de notícias por dados fixos."""
    sample = [
        {"site": "Fonte A", "title": "Manchete um", "url": "https://a.test/1", "tema": "geral"},
        {"site": "Fonte B", "title": "Manchete dois", "url": "https://b.test/2", "tema": "geral"},
    ]
    news_service.cache.clear()
    monkeypatch.setattr(news_service, "get_latest_news", lambda topic=None: sample)
    monkeypatch.setattr(news_service, "search_news", lambda term, limit=8: sample[:1])
    return sample


@pytest.fixture
def client(db_session, sent_codes, fake_news):
    application = create_app(run_startup=False)
    application.dependency_overrides[get_db] = lambda: db_session
    verification_store._pending.clear()
    with TestClient(application) as test_client:
        yield test_client
