"""Cadastros aguardando confirmação do código enviado por e-mail.

A implementação guarda tudo em memória: basta para um único processo, mas os
cadastros pendentes somem se o servidor reiniciar. Para rodar com vários
processos, troque por uma versão em Redis ou no banco com a mesma interface.
"""
import time
from collections.abc import Callable
from dataclasses import dataclass
from threading import Lock

from app.core.config import settings
from app.core.errors import ServiceError
from app.core.security import codes_match, generate_numeric_code


@dataclass
class PendingRegistration:
    name: str
    password_hash: str
    code: str
    expires_at: float
    attempts: int = 0


class VerificationStore:
    def __init__(
        self,
        ttl_seconds: int = settings.verification_code_ttl_seconds,
        max_attempts: int = settings.verification_max_attempts,
        clock: Callable[[], float] = time.time,
    ):
        self.ttl = ttl_seconds
        self.max_attempts = max_attempts
        self._clock = clock
        self._pending: dict[str, PendingRegistration] = {}
        self._lock = Lock()

    def start(self, email: str, name: str, password_hash: str) -> str:
        """Registra (ou substitui) um cadastro pendente e devolve o novo código."""
        code = generate_numeric_code()
        with self._lock:
            self._pending[email] = PendingRegistration(name, password_hash, code, self._clock() + self.ttl)
        return code

    def confirm(self, email: str, code: str) -> PendingRegistration:
        """Valida o código. Em caso de sucesso, remove e devolve o cadastro pendente."""
        with self._lock:
            pending = self._pending.get(email)
            if pending is None:
                raise ServiceError("Nenhum registro pendente para este email.")

            if self._clock() > pending.expires_at:
                del self._pending[email]
                raise ServiceError("Código expirado. Faça o cadastro novamente.")

            if not codes_match(pending.code, code):
                pending.attempts += 1
                if pending.attempts >= self.max_attempts:
                    del self._pending[email]
                    raise ServiceError("Muitas tentativas. Faça o cadastro novamente.")
                raise ServiceError("Código inválido.")

            return self._pending.pop(email)

    def discard(self, email: str) -> None:
        with self._lock:
            self._pending.pop(email, None)


verification_store = VerificationStore()
