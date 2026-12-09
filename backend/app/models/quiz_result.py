from sqlalchemy import Column, DateTime, Integer, ForeignKey, func
from app.core.database import Base

class QuizResult(Base):
    __tablename__ = "quiz_results"

    id = Column(Integer, primary_key=True)
    user_id = Column(Integer, ForeignKey("users.id"), index=True)
    quiz_id = Column(Integer, ForeignKey("game_quizzes.id"), index=True)
    score = Column(Integer)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
