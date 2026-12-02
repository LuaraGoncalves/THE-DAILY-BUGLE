from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
import os
import re
import secrets
import time
import requests
import bcrypt
from pydantic import BaseModel, Field, field_validator
from database import get_db
from models.user import User

router = APIRouter(tags=["Users"])

def hash_password(password: str) -> str:
    # Trunca explicitamente em 71 bytes
    safe_pwd = password.encode("utf-8")[:71]
    return bcrypt.hashpw(safe_pwd, bcrypt.gensalt()).decode("utf-8")

def verify_password(plain_password: str, hashed_password: str) -> bool:
    safe_pwd = plain_password.encode("utf-8")[:71]
    return bcrypt.checkpw(safe_pwd, hashed_password.encode("utf-8"))

# Memória temporária para guardar os códigos (em produção, usar Redis ou BD)
pending_verifications = {}
CODE_TTL_SECONDS = 15 * 60
MAX_CODE_ATTEMPTS = 5
EMAIL_RE = re.compile(r"^[^@\s]+@[^@\s]+\.[^@\s]+$")

def send_verification_email(to_email: str, code: str):
    api_key = os.getenv("EMAIL_API_KEY", "")
    from_email = os.getenv("EMAIL_FROM", "onboarding@resend.dev")

    if not api_key or api_key == "sua_chave_de_api_aqui":
        # Modo de desenvolvimento: Se não tiver config de e-mail, printa no console
        print(f"\n[EMAIL MOCK] Para: {to_email} | Código: {code}\n")
        return True

    try:
        # Exemplo utilizando a API do Resend (muito recomendada por ser simples)
        url = "https://api.resend.com/emails"
        headers = {
            "Authorization": f"Bearer {api_key}",
            "Content-Type": "application/json"
        }
        data = {
            "from": f"The Daily Bugle <{from_email}>",
            "to": [to_email],
            "subject": "The Daily Bugle - Código de Verificação",
            "html": f"<p>Olá leitor,</p><p>Seu código postal de validação para acessar a redação é: <strong>{code}</strong></p><p>O Redator-Chefe aguarda sua visita.</p>"
        }
        
        response = requests.post(url, headers=headers, json=data, timeout=10)
        
        if response.status_code in [200, 201]:
            print(f"E-mail enviado com sucesso via API para {to_email}")
            return True
        else:
            print(f"Erro na API de e-mail: {response.text}")
            print(f"[EMAIL MOCK] Código gerado: {code}")
            return False
            
    except Exception as e:
        print(f"Erro de conexão ao enviar e-mail: {e}")
        print(f"[EMAIL MOCK] Código gerado: {code}")
        return False

def _clean_email(value: str) -> str:
    value = value.strip().lower()
    if not EMAIL_RE.match(value):
        raise ValueError("Informe um e-mail válido.")
    return value

class RegisterRequest(BaseModel):
    nome: str = Field(min_length=2, max_length=100)
    email: str = Field(max_length=254)
    senha: str = Field(min_length=6, max_length=72)

    _email = field_validator("email")(_clean_email)

    @field_validator("nome")
    @classmethod
    def _strip_name(cls, value: str) -> str:
        return value.strip()

class LoginRequest(BaseModel):
    email: str = Field(max_length=254)
    senha: str = Field(min_length=1, max_length=72)

    _email = field_validator("email")(_clean_email)

@router.post("/register")
def request_registration(request: RegisterRequest, db: Session = Depends(get_db)):
    existing_user = db.query(User).filter(User.email == request.email).first()
    if existing_user:
        raise HTTPException(status_code=400, detail="Email já cadastrado.")

    if len(request.senha.encode("utf-8")) > 71:
        raise HTTPException(
            status_code=400,
            detail="Senha muito longa. Por favor, use uma senha com no máximo 72 caracteres."
        )
    
    # Gerar código de 6 dígitos com gerador seguro
    code = f"{secrets.randbelow(1_000_000):06d}"
    
    # Salvar na memória temporária
    pending_verifications[request.email] = {
        "nome": request.nome,
        "senha": hash_password(request.senha),
        "code": code,
        "expires_at": time.time() + CODE_TTL_SECONDS,
        "attempts": 0,
    }
    
    # Enviar o e-mail
    send_verification_email(request.email, code)
    
    return {"message": "Código de verificação enviado para o seu e-mail."}

class VerifyRequest(BaseModel):
    email: str = Field(max_length=254)
    code: str = Field(min_length=6, max_length=6)

    _email = field_validator("email")(_clean_email)

@router.post("/verify")
def verify_registration(request: VerifyRequest, db: Session = Depends(get_db)):
    pending = pending_verifications.get(request.email)
    if not pending:
        raise HTTPException(status_code=400, detail="Nenhum registro pendente para este email.")
    
    if time.time() > pending["expires_at"]:
        del pending_verifications[request.email]
        raise HTTPException(status_code=400, detail="Código expirado. Faça o cadastro novamente.")

    if not secrets.compare_digest(pending["code"], request.code.strip()):
        pending["attempts"] += 1
        if pending["attempts"] >= MAX_CODE_ATTEMPTS:
            del pending_verifications[request.email]
            raise HTTPException(status_code=400, detail="Muitas tentativas. Faça o cadastro novamente.")
        raise HTTPException(status_code=400, detail="Código inválido.")

    if db.query(User).filter(User.email == request.email).first():
        del pending_verifications[request.email]
        raise HTTPException(status_code=400, detail="Email já cadastrado.")
    
    # Código certo, criar o usuário
    new_user = User(
        name=pending["nome"],
        email=request.email,
        hashed_password=pending["senha"],
        is_subscriber=False
    )
    db.add(new_user)
    db.commit()
    db.refresh(new_user)
    
    # Limpar a memória
    del pending_verifications[request.email]
    
    return {
        "message": "Usuário criado e validado com sucesso!",
        "user": {"name": new_user.name, "email": new_user.email, "is_subscriber": new_user.is_subscriber},
    }

@router.post("/login")
def login_user(request: LoginRequest, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.email == request.email).first()
    if not user or not verify_password(request.senha, user.hashed_password):
        raise HTTPException(status_code=400, detail="Credenciais inválidas.")
    
    return {
        "message": f"Bem-vindo de volta, {user.name}!",
        "user": {"name": user.name, "email": user.email, "is_subscriber": user.is_subscriber},
    }

@router.post("/subscribe")
def activate_subscription(request: LoginRequest, db: Session = Depends(get_db)):
    raise HTTPException(status_code=503, detail="Assinatura disponível apenas como demonstração, sem cobrança.")
