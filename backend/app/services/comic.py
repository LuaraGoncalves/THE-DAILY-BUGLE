"""Tirinha do dia (XKCD), buscada pelo servidor para evitar problemas de CORS no navegador."""
from datetime import date

import requests

from app.core.errors import ServiceError

_cache: dict[str, object] = {"day": None, "data": None}
MISSING_COMICS = {404}  # o XKCD 404 não existe (piada do autor)


def comic_number_for(day: date, latest: int) -> int:
    number = (day.toordinal() % latest) + 1
    return number + 1 if number in MISSING_COMICS else number


def get_daily_comic(today: date | None = None) -> dict:
    today = today or date.today()
    if _cache["day"] == today and _cache["data"]:
        return _cache["data"]  # type: ignore[return-value]

    try:
        latest = int(requests.get("https://xkcd.com/info.0.json", timeout=8).json().get("num", 2800))
        number = comic_number_for(today, latest)
        comic = requests.get(f"https://xkcd.com/{number}/info.0.json", timeout=8).json()
    except (requests.RequestException, ValueError) as exc:
        raise ServiceError("Tirinha indisponível no momento.", status_code=503) from exc

    data = {
        "title": comic.get("safe_title") or comic.get("title", ""),
        "img": comic.get("img", ""),
        "alt": comic.get("alt", ""),
        "url": f"https://xkcd.com/{number}/",
    }
    _cache.update(day=today, data=data)
    return data
