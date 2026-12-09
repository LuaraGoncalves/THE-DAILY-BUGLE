"""Atalho para popular os jogos: `python seed.py` (a API também faz isso ao iniciar)."""
from app.core.database import init_db
from app.data.seed import seed_games

if __name__ == "__main__":
    init_db()
    print(f"Banco populado com sucesso! ({seed_games()} jogos novos)")
