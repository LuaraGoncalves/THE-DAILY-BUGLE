"""Jogos do dia: o mesmo enigma, desafio e quiz para todos os leitores em cada dia."""
import json
from dataclasses import dataclass, field
from datetime import date

from sqlalchemy.orm import Session

from app.core.errors import ServiceError
from app.models import GameEnigma, GameLogic, GameQuiz
from app.services.text import normalize_text

ARTICLES = {"o", "a", "os", "as", "um", "uma", "uns", "umas"}


@dataclass(frozen=True)
class DailyGame:
    question: str
    answer: str
    accepted: tuple[str, ...]
    options: list[str] = field(default_factory=list)
    explanation: str | None = None


_daily_cache: dict[str, object] = {"day": None, "games": None}


def _as_list(value) -> list:
    if isinstance(value, str):
        return json.loads(value)
    return list(value or [])


def _pick(db: Session, model, day_index: int):
    total = db.query(model).count()
    if not total:
        return None
    return db.query(model).order_by(model.id).offset(day_index % total).first()


def load_daily(db: Session, today: date | None = None) -> dict[str, DailyGame] | None:
    """Escolhe um jogo de cada tipo pelo dia do ano. O resultado fica em cache até virar o dia."""
    today = today or date.today()
    if _daily_cache["day"] == today and _daily_cache["games"] is not None:
        return _daily_cache["games"]  # type: ignore[return-value]

    day_index = today.timetuple().tm_yday
    enigma = _pick(db, GameEnigma, day_index)
    logic = _pick(db, GameLogic, day_index)
    quiz = _pick(db, GameQuiz, day_index)
    if not (enigma and logic and quiz):
        return None

    games = {
        "enigma": DailyGame(enigma.question, enigma.answer, (enigma.answer,)),
        "logic": DailyGame(logic.question, logic.answer, (logic.answer, *_as_list(logic.correct_answers))),
        "quiz": DailyGame(
            quiz.question,
            quiz.correct_option,
            (quiz.correct_option,),
            options=_as_list(quiz.options),
            explanation=quiz.explanation,
        ),
    }
    _daily_cache.update(day=today, games=games)
    return games


def reset_cache() -> None:
    _daily_cache.update(day=None, games=None)


def public_questions(games: dict[str, DailyGame] | None) -> dict:
    """Versão das perguntas que pode ir para o navegador (sem respostas)."""
    if not games:
        return {}
    return {
        "enigma": {"question": games["enigma"].question},
        "logic": {"question": games["logic"].question},
        "quiz": {"question": games["quiz"].question, "options": games["quiz"].options},
    }


def _without_article(text: str) -> str:
    words = text.split()
    if words and words[0] in ARTICLES:
        words = words[1:]
    return " ".join(words)


def is_correct(game_type: str, game: DailyGame, answer: str) -> bool:
    given = normalize_text(answer)
    if game_type == "quiz":  # letras A-D: "a" não pode ser tratado como artigo
        return given == normalize_text(game.answer)
    given = _without_article(given)
    return any(given == _without_article(normalize_text(option)) for option in game.accepted)


def check_answer(db: Session, game_type: str, answer: str, reveal: bool = False) -> dict:
    games = load_daily(db)
    if not games:
        raise ServiceError("Os jogos do dia ainda não foram cadastrados.", status_code=404)
    game = games[game_type]

    if reveal:
        return {"correct": False, "message": "Resposta revelada.", "answer": game.answer, "explanation": game.explanation}

    if not normalize_text(answer):
        raise ServiceError("Digite uma resposta.")

    correct = is_correct(game_type, game, answer)
    if game_type == "quiz":  # no quiz o gabarito aparece sempre após a tentativa
        return {
            "correct": correct,
            "message": "Resposta correta!" if correct else "Resposta incorreta.",
            "answer": game.answer,
            "explanation": game.explanation,
        }
    return {
        "correct": correct,
        "message": "Resposta correta!" if correct else "Ainda não. Tente de novo!",
        "answer": game.answer if correct else None,
    }
