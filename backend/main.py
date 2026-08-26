import os
import time
import sys
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from fastapi.requests import Request
from starlette.middleware.base import BaseHTTPMiddleware

sys.path.append(os.path.dirname(os.path.abspath(__file__)))

from database import Base, engine, get_db
from routes.user_routes import router as user_router
from routes.games_routes import router as games_router
from routes.news_routes import router as news_router
from routes.chat_routes import router as chat_router

from models.user import User
from models.quiz import GameQuiz
from models.enigma import GameEnigma
from models.logic import GameLogic
from models.quiz_result import QuizResult
from models.message import MessageModel

from utils.logger import logger

Base.metadata.create_all(bind=engine)

app = FastAPI(title="Informative Chatbot API")

class LoggingMiddleware(BaseHTTPMiddleware):
    async def dispatch(self, request: Request, call_next):
        start_time = time.time()
        
        # Processa a requisição
        try:
            response = await call_next(request)
            process_time = time.time() - start_time
            
            # Log estruturado de sucesso usando dicionário `extra` para cair no JSON
            logger.info(
                f"Request {request.method} {request.url.path} completed in {process_time:.4f}s",
                extra={'extra_data': {
                    "method": request.method,
                    "path": request.url.path,
                    "status_code": response.status_code,
                    "process_time_s": round(process_time, 4),
                    "client_ip": request.client.host if request.client else None
                }}
            )
            return response
            
        except Exception as e:
            process_time = time.time() - start_time
            logger.error(
                f"Request {request.method} {request.url.path} failed with {type(e).__name__} in {process_time:.4f}s",
                exc_info=True,
                extra={'extra_data': {
                    "method": request.method,
                    "path": request.url.path,
                    "process_time_s": round(process_time, 4),
                    "client_ip": request.client.host if request.client else None
                }}
            )
            raise e

app.add_middleware(LoggingMiddleware)

@app.exception_handler(Exception)
async def global_exception_handler(request: Request, exc: Exception):
    # O logger.error já foi chamado pelo middleware (se ocorreu lá dentro)
    # ou podemos logar aqui caso falhe fora da cadeia
    return JSONResponse(
        status_code=500,
        content={"message": "Internal server error occurred. Check the logs."},
        headers={"Access-Control-Allow-Origin": "*"}
    )

@app.on_event("startup")
async def startup_event():
    logger.info("A API do Informative Chatbot iniciou.")

# Configuração CORS (permitindo o frontend do Next.js se comunicar)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], # Na produção, mude para a URL do seu frontend
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Registrando os Routers da Arquitetura Limpa
app.include_router(user_router)
app.include_router(games_router)
app.include_router(news_router)
app.include_router(chat_router)

@app.get("/")
def read_root():
    return {"message": "Bem vindo ao backend FastAPI do Informative Chatbot!"}

@app.get("/health")
def health_check():
    return {"status": "ok", "service": "Informative Chatbot API"}
