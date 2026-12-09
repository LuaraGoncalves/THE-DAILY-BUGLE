from typing import Literal

from pydantic import BaseModel, Field

GameType = Literal["enigma", "logic", "quiz"]


class QuestionOut(BaseModel):
    question: str


class QuizOut(QuestionOut):
    options: list[str]


class DailyGamesOut(BaseModel):
    """Perguntas do dia — sem as respostas, que ficam só no servidor."""

    enigma: QuestionOut | None = None
    logic: QuestionOut | None = None
    quiz: QuizOut | None = None


class AnswerRequest(BaseModel):
    game_type: GameType
    answer: str = Field(default="", max_length=200)
    reveal: bool = False


class AnswerResult(BaseModel):
    correct: bool
    message: str
    answer: str | None = None
    explanation: str | None = None


class ComicOut(BaseModel):
    title: str
    img: str
    alt: str = ""
    url: str
