from sqlalchemy import JSON, Column, Integer, String
from app.core.database import Base

class GameLogic(Base):
    __tablename__ = "game_logics"
    id = Column(Integer, primary_key=True, index=True)
    question = Column(String(255), nullable=False)
    answer = Column(String(255), nullable=False)
    correct_answers = Column(JSON, nullable=True)
