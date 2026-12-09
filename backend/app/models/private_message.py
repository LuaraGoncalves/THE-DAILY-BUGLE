from sqlalchemy import Column, Integer, String, Text
from app.core.database import Base


class PrivateMessage(Base):
    __tablename__ = "private_messages"
    id = Column(Integer, primary_key=True)
    owner = Column(String(64), nullable=False, index=True)
    user_message = Column(Text, nullable=False)
    bot_response = Column(Text, nullable=False)
