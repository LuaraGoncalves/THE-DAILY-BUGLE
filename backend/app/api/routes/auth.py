from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.schemas.auth import AuthResponse, LoginRequest, MessageResponse, RegisterRequest, UserOut, VerifyRequest
from app.services import auth as auth_service

router = APIRouter(tags=["Leitores"])


@router.post("/register", response_model=MessageResponse)
def register(payload: RegisterRequest, db: Session = Depends(get_db)):
    auth_service.request_registration(db, payload.nome, payload.email, payload.senha)
    return {"message": "Código de verificação enviado para o seu e-mail."}


@router.post("/verify", response_model=AuthResponse)
def verify(payload: VerifyRequest, db: Session = Depends(get_db)):
    user = auth_service.confirm_registration(db, payload.email, payload.code)
    return {"message": "Usuário criado e validado com sucesso!", "user": UserOut.model_validate(user)}


@router.post("/login", response_model=AuthResponse)
def login(payload: LoginRequest, db: Session = Depends(get_db)):
    user = auth_service.authenticate(db, payload.email, payload.senha)
    return {"message": f"Bem-vindo de volta, {user.name}!", "user": UserOut.model_validate(user)}


@router.post("/subscribe", status_code=503)
def subscribe():
    raise HTTPException(status_code=503, detail="Assinatura disponível apenas como demonstração, sem cobrança.")
