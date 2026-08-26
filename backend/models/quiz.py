from sqlalchemy import Column, DateTime, Integer, String, Text, Enum, JSON, ForeignKey
from database import Base

class GameQuiz(Base):
    __tablename__ = "game_quizzes"
    id = Column(Integer, primary_key=True, index=True)
    question = Column(String(255), nullable=False)
    options = Column(JSON,nullable=False)# JSON text with options e.g. "A,B,C,D"
    correct_option = Column(Enum("A", "B", "C", "D"), nullable=False)
    explanation = Column(Text, nullable=True)
    selected_option = Column(Enum("A","B","C","D"))