import hashlib
import secrets

import bcrypt

# O bcrypt só considera os primeiros 72 bytes da senha; truncamos de forma explícita.
_BCRYPT_MAX_BYTES = 71


def hash_password(password: str) -> str:
    return bcrypt.hashpw(password.encode("utf-8")[:_BCRYPT_MAX_BYTES], bcrypt.gensalt()).decode("utf-8")


def verify_password(plain_password: str, hashed_password: str) -> bool:
    return bcrypt.checkpw(plain_password.encode("utf-8")[:_BCRYPT_MAX_BYTES], hashed_password.encode("utf-8"))


def password_too_long(password: str) -> bool:
    return len(password.encode("utf-8")) > _BCRYPT_MAX_BYTES


def generate_numeric_code(digits: int = 6) -> str:
    return f"{secrets.randbelow(10**digits):0{digits}d}"


def codes_match(expected: str, given: str) -> bool:
    return secrets.compare_digest(expected, given.strip())


def new_anonymous_token() -> str:
    return secrets.token_urlsafe(32)


def hash_token(token: str) -> str:
    return hashlib.sha256(token.encode()).hexdigest()
