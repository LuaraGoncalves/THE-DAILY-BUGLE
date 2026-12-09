from fastapi import APIRouter

from app.core.config import settings
from app.core.database import check_database_connection

router = APIRouter(tags=["Status"])


@router.get("/")
def root():
    return {"message": "Bem-vindo à API do The Daily Bugle! Documentação em /docs."}


@router.get("/health")
def health():
    check_database_connection()
    return {"status": "ok", "service": settings.app_name, "database": "ok"}
