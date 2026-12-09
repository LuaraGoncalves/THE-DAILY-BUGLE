from pydantic import BaseModel, ConfigDict, Field


class ChatRequest(BaseModel):
    message: str = Field(min_length=1, max_length=200)


class ChatResponse(BaseModel):
    response: str


class HistoryItem(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    user_message: str
    bot_response: str


class ClearHistoryResponse(BaseModel):
    message: str
    deleted: int
