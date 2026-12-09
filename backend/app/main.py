"""Montagem da aplicação FastAPI: middlewares, tratamento de erros, rotas e inicialização."""
import time
from contextlib import asynccontextmanager

from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

from app.api.router import api_router
from app.core.config import settings
from app.core.database import init_db
from app.core.errors import ServiceError
from app.core.logging import logger
from app.data.seed import seed_games


@asynccontextmanager
async def lifespan(_: FastAPI):
    init_db()
    seed_games()
    logger.info("A API do The Daily Bugle iniciou.")
    yield


def _log_request(request: Request, status: int | None, started: float, error: Exception | None = None):
    elapsed = round(time.perf_counter() - started, 4)
    extra = {"extra_data": {
        "method": request.method,
        "path": request.url.path,
        "status_code": status,
        "process_time_s": elapsed,
        "client_ip": request.client.host if request.client else None,
    }}
    if error is None:
        logger.info(f"{request.method} {request.url.path} -> {status} em {elapsed}s", extra=extra)
    else:
        logger.error(f"{request.method} {request.url.path} falhou com {type(error).__name__} em {elapsed}s", exc_info=error, extra=extra)


def create_app(run_startup: bool = True) -> FastAPI:
    app = FastAPI(
        title=settings.app_name,
        description="Notícias agregadas, chatbot Redator-Chefe e jogos diários.",
        lifespan=lifespan if run_startup else None,
    )

    @app.middleware("http")
    async def log_requests(request: Request, call_next):
        started = time.perf_counter()
        try:
            response = await call_next(request)
        except Exception as exc:
            _log_request(request, None, started, exc)
            raise
        _log_request(request, response.status_code, started)
        return response

    app.add_middleware(
        CORSMiddleware,
        allow_origins=settings.cors_origins,
        allow_credentials=True,
        allow_methods=["*"],
        allow_headers=["*"],
    )

    @app.exception_handler(ServiceError)
    async def service_error_handler(_: Request, exc: ServiceError):
        return JSONResponse(status_code=exc.status_code, content={"detail": exc.message})

    @app.exception_handler(Exception)
    async def unexpected_error_handler(_: Request, __: Exception):
        return JSONResponse(status_code=500, content={"detail": "Erro interno no servidor. Consulte os logs."})

    app.include_router(api_router)
    return app


app = create_app()
