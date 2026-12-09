"""Ponto de entrada mantido para os comandos de sempre: `uvicorn main:app --reload`."""
from app.main import app

__all__ = ["app"]
