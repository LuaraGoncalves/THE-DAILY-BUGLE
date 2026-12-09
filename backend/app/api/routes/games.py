from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.schemas.games import AnswerRequest, AnswerResult, ComicOut, DailyGamesOut
from app.services import comic as comic_service
from app.services import games as games_service

router = APIRouter(prefix="/games", tags=["Jogos"])


@router.get("/daily", response_model=DailyGamesOut, response_model_exclude_none=True)
def daily_games(db: Session = Depends(get_db)):
    return games_service.public_questions(games_service.load_daily(db))


@router.post("/check", response_model=AnswerResult)
def check_answer(payload: AnswerRequest, db: Session = Depends(get_db)):
    return games_service.check_answer(db, payload.game_type, payload.answer, payload.reveal)


@router.get("/comic", response_model=ComicOut)
def daily_comic():
    return comic_service.get_daily_comic()
