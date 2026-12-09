"""Importa todos os modelos para que o SQLAlchemy conheça todas as tabelas."""
from app.models.enigma import GameEnigma
from app.models.logic import GameLogic
from app.models.private_message import PrivateMessage
from app.models.quiz import GameQuiz
from app.models.quiz_result import QuizResult
from app.models.user import User

__all__ = ["GameEnigma", "GameLogic", "GameQuiz", "PrivateMessage", "QuizResult", "User"]
