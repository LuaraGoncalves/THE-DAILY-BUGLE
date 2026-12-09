from fastapi import APIRouter

from app.api.routes import auth, chat, games, health, news

api_router = APIRouter()
for module in (health, auth, chat, news, games):
    api_router.include_router(module.router)
