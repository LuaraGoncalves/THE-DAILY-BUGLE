"""Regras de conta do leitor: cadastro em duas etapas e login."""
from collections.abc import Callable

from sqlalchemy.orm import Session

from app.core.errors import ServiceError
from app.core.security import hash_password, password_too_long, verify_password
from app.models import User
from app.services import email
from app.services.verification import VerificationStore, verification_store

SendCode = Callable[[str, str], bool]


def _find_user(db: Session, email_address: str) -> User | None:
    return db.query(User).filter(User.email == email_address).first()


def request_registration(
    db: Session,
    name: str,
    email_address: str,
    password: str,
    store: VerificationStore = verification_store,
    send_code: SendCode | None = None,
) -> None:
    if _find_user(db, email_address):
        raise ServiceError("Email já cadastrado.")
    if password_too_long(password):
        raise ServiceError("Senha muito longa. Use no máximo 71 caracteres.")

    code = store.start(email_address, name, hash_password(password))
    (send_code or email.send_verification_code)(email_address, code)


def confirm_registration(
    db: Session, email_address: str, code: str, store: VerificationStore = verification_store
) -> User:
    pending = store.confirm(email_address, code)
    if _find_user(db, email_address):
        raise ServiceError("Email já cadastrado.")

    user = User(name=pending.name, email=email_address, hashed_password=pending.password_hash, is_subscriber=False)
    db.add(user)
    db.commit()
    db.refresh(user)
    return user


def authenticate(db: Session, email_address: str, password: str) -> User:
    user = _find_user(db, email_address)
    if not user or not verify_password(password, user.hashed_password):
        raise ServiceError("Credenciais inválidas.")
    return user
