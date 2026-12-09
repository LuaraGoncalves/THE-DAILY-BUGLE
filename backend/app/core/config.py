"""Configuração central da aplicação.

Todas as variáveis de ambiente são lidas aqui, uma única vez. O resto do código
importa `settings` em vez de chamar `os.getenv` espalhado pelos módulos.
"""
import os
from dataclasses import dataclass, field
from pathlib import Path

from dotenv import load_dotenv

BASE_DIR = Path(__file__).resolve().parents[2]  # pasta backend/
load_dotenv(BASE_DIR / ".env")

_PLACEHOLDER_KEYS = {"", "sua_chave_de_api_aqui"}


def _csv(value: str) -> list[str]:
    return [item.strip() for item in value.split(",") if item.strip()]


@dataclass(frozen=True)
class Settings:
    app_name: str = "The Daily Bugle API"
    environment: str = field(default_factory=lambda: os.getenv("APP_ENV", "development"))
    database_url: str = field(default_factory=lambda: os.getenv("DATABASE_URL", "sqlite:///./bugle.db"))
    cors_origins: list[str] = field(
        default_factory=lambda: _csv(os.getenv("CORS_ORIGINS", "http://localhost:3000,http://127.0.0.1:3000"))
    )
    email_api_key: str = field(default_factory=lambda: os.getenv("EMAIL_API_KEY", ""))
    email_from: str = field(default_factory=lambda: os.getenv("EMAIL_FROM", "onboarding@resend.dev"))
    log_dir: Path = field(default_factory=lambda: Path(os.getenv("LOG_DIR", BASE_DIR / "logs")))

    # Regras de negócio ajustáveis
    news_cache_seconds: int = 300
    verification_code_ttl_seconds: int = 15 * 60
    verification_max_attempts: int = 5
    chat_history_limit: int = 10
    chat_cookie_name: str = "bugle_chat"

    @property
    def is_production(self) -> bool:
        return self.environment == "production"

    @property
    def email_enabled(self) -> bool:
        return self.email_api_key not in _PLACEHOLDER_KEYS


settings = Settings()
