from pydantic import BaseModel


class NewsItem(BaseModel):
    site: str
    title: str
    url: str
    tema: str | None = None
    published_at: str | None = None
