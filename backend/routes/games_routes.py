from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from datetime import datetime
import json
from pydantic import BaseModel
from bot.utils import normalize_text
from database import get_db
from models.enigma import GameEnigma
from models.logic import GameLogic
from models.quiz import GameQuiz

router = APIRouter(tags=["Games"])

_daily_cache = {"day": None, "data": None}

class GameAnswerRequest(BaseModel):
    game_type: str
    answer: str

@router.get("/games/daily")
def get_daily_games(db: Session = Depends(get_db)):
    # Usar o dia do ano para determinar o index do jogo diário
    day_of_year = datetime.now().timetuple().tm_yday
    
    if _daily_cache["day"] == day_of_year and _daily_cache["data"] is not None:
        return _daily_cache["data"]
    
    enigmas_count = db.query(GameEnigma).count()
    logics_count = db.query(GameLogic).count()
    quizzes_count = db.query(GameQuiz).count()
    
    if not enigmas_count or not logics_count or not quizzes_count:
        return {}
        
    daily_enigma = db.query(GameEnigma).offset(day_of_year % enigmas_count).first()
    daily_logic = db.query(GameLogic).offset(day_of_year % logics_count).first()
    daily_quiz = db.query(GameQuiz).offset(day_of_year % quizzes_count).first()
    
    quiz_opts = daily_quiz.options
    if isinstance(quiz_opts, str):
        quiz_opts = json.loads(quiz_opts)

    result = {
        "enigma": {
            "question": daily_enigma.question,
            "answer": daily_enigma.answer
        },
        "logic": {
            "question": daily_logic.question,
            "answer": daily_logic.answer
        },
        "quiz": {
            "question": daily_quiz.question,
            "options": quiz_opts,
            "correct_option": daily_quiz.correct_option,
            "explanation": daily_quiz.explanation
        }
    }
    
    _daily_cache["day"] = day_of_year
    _daily_cache["data"] = result
    
    return result

@router.post("/games/check")
def check_daily_game_answer(request: GameAnswerRequest, db: Session = Depends(get_db)):
    daily_games = get_daily_games(db)
    game_type = request.game_type.lower().strip()

    if game_type not in daily_games:
        return {"correct": False, "message": "Jogo não encontrado."}

    expected = daily_games[game_type].get("answer") or daily_games[game_type].get("correct_option")
    if not expected:
        return {"correct": False, "message": "Esse jogo não tem resposta configurada."}

    correct = normalize_text(request.answer) == normalize_text(str(expected))
    return {
        "correct": correct,
        "message": "Resposta correta!" if correct else "Resposta incorreta. Tente novamente.",
        "answer": expected
    }
