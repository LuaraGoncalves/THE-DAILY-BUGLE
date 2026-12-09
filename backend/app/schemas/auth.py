import re

from pydantic import BaseModel, ConfigDict, Field, field_validator

EMAIL_RE = re.compile(r"^[^@\s]+@[^@\s]+\.[^@\s]+$")


def normalize_email(value: str) -> str:
    value = value.strip().lower()
    if not EMAIL_RE.match(value):
        raise ValueError("Informe um e-mail válido.")
    return value


class _EmailPayload(BaseModel):
    email: str = Field(max_length=254)

    @field_validator("email")
    @classmethod
    def _normalize_email(cls, value: str) -> str:
        return normalize_email(value)


class RegisterRequest(_EmailPayload):
    nome: str = Field(min_length=2, max_length=100)
    senha: str = Field(min_length=6, max_length=72)

    @field_validator("nome")
    @classmethod
    def _strip_name(cls, value: str) -> str:
        return value.strip()


class LoginRequest(_EmailPayload):
    senha: str = Field(min_length=1, max_length=72)


class VerifyRequest(_EmailPayload):
    code: str = Field(min_length=6, max_length=6)


class UserOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    name: str
    email: str
    is_subscriber: bool = False


class MessageResponse(BaseModel):
    message: str


class AuthResponse(MessageResponse):
    user: UserOut
