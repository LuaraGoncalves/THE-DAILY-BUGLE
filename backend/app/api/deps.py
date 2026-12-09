from fastapi import Request, Response

from app.core.config import settings
from app.core.security import hash_token, new_anonymous_token

COOKIE_MAX_AGE = 30 * 86400


def read_chat_owner(request: Request) -> str | None:
    """Identifica o leitor anônimo pelo cookie do chat (guardamos só o hash do token)."""
    token = request.cookies.get(settings.chat_cookie_name, "")
    return hash_token(token) if len(token) == 43 else None


def ensure_chat_owner(request: Request, response: Response) -> str:
    """Igual a `read_chat_owner`, mas cria o cookie anônimo quando ele ainda não existe."""
    owner = read_chat_owner(request)
    if owner:
        return owner

    token = new_anonymous_token()
    response.set_cookie(
        settings.chat_cookie_name,
        token,
        httponly=True,
        secure=settings.is_production,
        samesite="none" if settings.is_production else "lax",
        max_age=COOKIE_MAX_AGE,
    )
    return hash_token(token)
