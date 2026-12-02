import json
import time
from datetime import datetime

import requests
from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field
from sqlalchemy.orm import Session

from bot.utils import normalize_text
from database import get_db
from models.enigma import GameEnigma
from models.logic import GameLogic
from models.quiz import GameQuiz

router = APIRouter(prefix="/games", tags=["Games"])

_daily_cache = {"day": None, "data": None}
_comic_cache = {"day": None, "data": None}


class GameAnswerRequest(BaseModel):
    game_type: str = Field(pattern="^(enigma|logic|quiz)$")
    answer: str = Field(default="", max_length=200)
    reveal: bool = False


def _load_daily(db: Session):
    """Escolhe um jogo de cada tipo com base no dia do ano (mesmo jogo para todos no dia)."""
    day_of_year = datetime.now().timetuple().tm_yday
    if _daily_cache["day"] == day_of_year and _daily_cache["data"] is not None:
        return _daily_cache["data"]

    counts = {
        "enigma": db.query(GameEnigma).count(),
        "logic": db.query(GameLogic).count(),
        "quiz": db.query(GameQuiz).count(),
    }
    if not all(counts.values()):
        return None

    enigma = db.query(GameEnigma).order_by(GameEnigma.id).offset(day_of_year % counts["enigma"]).first()
    logic = db.query(GameLogic).order_by(GameLogic.id).offset(day_of_year % counts["logic"]).first()
    quiz = db.query(GameQuiz).order_by(GameQuiz.id).offset(day_of_year % counts["quiz"]).first()

    quiz_opts = quiz.options
    if isinstance(quiz_opts, str):
        quiz_opts = json.loads(quiz_opts)

    logic_answers = logic.correct_answers or []
    if isinstance(logic_answers, str):
        logic_answers = json.loads(logic_answers)

    data = {
        "enigma": {"question": enigma.question, "answer": enigma.answer, "accepted": [enigma.answer]},
        "logic": {"question": logic.question, "answer": logic.answer, "accepted": [logic.answer, *logic_answers]},
        "quiz": {
            "question": quiz.question,
            "options": quiz_opts,
            "answer": quiz.correct_option,
            "accepted": [quiz.correct_option],
            "explanation": quiz.explanation,
        },
    }
    _daily_cache["day"] = day_of_year
    _daily_cache["data"] = data
    return data


@router.get("/daily")
def get_daily_games(db: Session = Depends(get_db)):
    """Retorna as perguntas do dia sem entregar as respostas ao navegador."""
    data = _load_daily(db)
    if not data:
        return {}
    return {
        "enigma": {"question": data["enigma"]["question"]},
        "logic": {"question": data["logic"]["question"]},
        "quiz": {"question": data["quiz"]["question"], "options": data["quiz"]["options"]},
    }


def _strip_article(text: str) -> str:
    words = text.split()
    if words and words[0] in {"o", "a", "os", "as", "um", "uma", "uns", "umas"}:
        words = words[1:]
    return " ".join(words)


@router.post("/check")
def check_daily_game_answer(request: GameAnswerRequest, db: Session = Depends(get_db)):
    data = _load_daily(db)
    if not data:
        raise HTTPException(status_code=404, detail="Os jogos do dia ainda não foram cadastrados.")

    game = data[request.game_type]
    official = game["answer"]
    explanation = game.get("explanation")

    if request.reveal:
        return {"correct": False, "message": "Resposta revelada.", "answer": official, "explanation": explanation}

    if not normalize_text(request.answer):
        raise HTTPException(status_code=400, detail="Digite uma resposta.")

    if request.game_type == "quiz":
        correct = normalize_text(request.answer) == normalize_text(official)
    else:
        given = _strip_article(normalize_text(request.answer))
        correct = any(given == _strip_article(normalize_text(str(option))) for option in game["accepted"])

    if request.game_type == "quiz":
        # No quiz sempre mostramos o gabarito depois da tentativa
        return {
            "correct": correct,
            "message": "Resposta correta!" if correct else "Resposta incorreta.",
            "answer": official,
            "explanation": explanation,
        }

    return {
        "correct": correct,
        "message": "Resposta correta!" if correct else "Ainda não. Tente de novo!",
        "answer": official if correct else None,
    }


@router.get("/comic")
def get_daily_comic():
    """Busca a tirinha do dia no XKCD pelo servidor (evita problemas de CORS no navegador)."""
    today = datetime.now().date().isoformat()
    if _comic_cache["day"] == today and _comic_cache["data"]:
        return _comic_cache["data"]

    try:
        latest = requests.get("https://xkcd.com/info.0.json", timeout=8).json()
        max_num = int(latest.get("num", 2800))
        day_number = int(time.time() // 86400)
        number = (day_number % max_num) + 1
        if number == 404:  # o XKCD 404 não existe (piada do autor)
            number = 405
        comic = requests.get(f"https://xkcd.com/{number}/info.0.json", timeout=8).json()
    except (requests.RequestException, ValueError):
        raise HTTPException(status_code=503, detail="Tirinha indisponível no momento.")

    data = {
        "title": comic.get("safe_title") or comic.get("title"),
        "img": comic.get("img"),
        "alt": comic.get("alt", ""),
        "url": f"https://xkcd.com/{number}/",
    }
    _comic_cache["day"] = today
    _comic_cache["data"] = data
    return data
