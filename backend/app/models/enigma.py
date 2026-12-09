from sqlalchemy import Column, Integer, String
from app.core.database import Base

class GameEnigma(Base):
    __tablename__ = "game_enigmas"
    id = Column(Integer, primary_key=True, index=True)
    question = Column(String(255), nullable=False)
    answer = Column(String(255), nullable=False)