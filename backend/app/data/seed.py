"""Conteúdo inicial dos jogos. Rodar várias vezes é seguro: só adiciona o que falta."""
from sqlalchemy.orm import Session

from app.core.database import SessionLocal, init_db
from app.core.logging import logger
from app.models import GameEnigma, GameLogic, GameQuiz

ENIGMAS = [
    {"question": "Sempre estou faminto, devo sempre ser alimentado. O dedo que toco logo se tornará vermelho. O que sou eu?", "answer": "O Fogo"},
    {"question": "Tenho cidades, mas não tenho casas. Tenho montanhas, mas não tenho árvores. Tenho água, mas não tenho peixes. O que sou eu?", "answer": "Um Mapa"},
    {"question": "Quanto mais você tira de mim, maior eu fico. O que sou eu?", "answer": "Um Buraco"},
    {"question": "Tenho chaves, mas não abro portas. Tenho espaço, mas não tenho quartos. O que sou eu?", "answer": "Um Teclado"},
    {"question": "Quanto mais seca, mais molhada fica. O que é?", "answer": "A Toalha"},
    {"question": "Tem dentes, mas não morde. O que é?", "answer": "O Pente"},
    {"question": "Anda deitado e dorme em pé. O que é?", "answer": "O Pé"},
]

LOGICS = [
    {"question": "Um homem olha para uma fotografia e diz: 'Irmãos e irmãs, eu não tenho. Mas o pai deste homem é filho do meu pai.' Quem está na fotografia?", "answer": "O filho dele", "correct_answers": ["filho dele", "seu filho", "filho"]},
    {"question": "Você está numa corrida e ultrapassa o segundo colocado. Em que posição você está agora?", "answer": "Em segundo lugar", "correct_answers": ["segundo", "segundo lugar", "2", "2o", "2 lugar"]},
    {"question": "O que vem uma vez em um minuto, duas vezes em um momento, mas nunca em mil anos?", "answer": "A letra M", "correct_answers": ["m", "letra m"]},
    {"question": "Se 5 máquinas levam 5 minutos para fazer 5 peças, quantos minutos 100 máquinas levam para fazer 100 peças?", "answer": "5 minutos", "correct_answers": ["5", "cinco", "cinco minutos"]},
    {"question": "Um tijolo pesa 1 kg mais meio tijolo. Quanto pesa o tijolo inteiro?", "answer": "2 kg", "correct_answers": ["2", "2kg", "dois", "dois quilos", "2 quilos"]},
    {"question": "A mãe de Maria tem quatro filhas: Lala, Lele, Lili e... qual é o nome da quarta?", "answer": "Maria", "correct_answers": ["maria"]},
]

QUIZZES = [
    {"question": "Qual foi o primeiro planeta a ser descoberto usando um telescópio?", "options": ["Marte", "Netuno", "Urano", "Júpiter"], "correct_option": "C", "explanation": "Urano foi descoberto por William Herschel em 1781."},
    {"question": "Qual foi a primeira vacina desenvolvida no mundo?", "options": ["Raiva", "Varíola", "Poliomielite", "Tétano"], "correct_option": "B", "explanation": "A vacina contra a varíola foi desenvolvida por Edward Jenner em 1796."},
    {"question": "Quem escreveu a obra clássica 'A Divina Comédia'?", "options": ["Homero", "Dante Alighieri", "Virgílio", "William Shakespeare"], "correct_option": "B", "explanation": "Escrita por Dante Alighieri no século XIV."},
    {"question": "Em que ano Johannes Gutenberg apresentou sua prensa de tipos móveis na Europa?", "options": ["Por volta de 1440", "Por volta de 1520", "Por volta de 1300", "Por volta de 1610"], "correct_option": "A", "explanation": "A prensa de Gutenberg surgiu por volta de 1440 e revolucionou a imprensa."},
    {"question": "Qual é o maior bioma do Brasil em extensão?", "options": ["Cerrado", "Mata Atlântica", "Caatinga", "Amazônia"], "correct_option": "D", "explanation": "A Amazônia ocupa cerca de 49% do território brasileiro."},
    {"question": "Qual elemento químico tem o símbolo 'Au'?", "options": ["Prata", "Ouro", "Alumínio", "Argônio"], "correct_option": "B", "explanation": "'Au' vem do latim aurum, que significa ouro."},
    {"question": "Qual destes foi o primeiro jornal impresso no Brasil?", "options": ["Correio Braziliense", "Gazeta do Rio de Janeiro", "Jornal do Commercio", "Diário de Pernambuco"], "correct_option": "B", "explanation": "A Gazeta do Rio de Janeiro começou a circular em 10 de setembro de 1808."},
]


def seed_games(db: Session | None = None) -> int:
    """Adiciona os jogos que ainda não existem (comparando pela pergunta). Retorna quantos entraram."""
    own_session = db is None
    db = db or SessionLocal()
    try:
        added = 0
        for model, items in ((GameEnigma, ENIGMAS), (GameLogic, LOGICS), (GameQuiz, QUIZZES)):
            existing = {row.question for row in db.query(model.question).all()}
            new_items = [model(**item) for item in items if item["question"] not in existing]
            db.add_all(new_items)
            added += len(new_items)
        db.commit()
        return added
    except Exception:
        db.rollback()
        logger.exception("Erro ao popular os jogos")
        raise
    finally:
        if own_session:
            db.close()


if __name__ == "__main__":
    init_db()
    print(f"Banco populado com sucesso! ({seed_games()} jogos novos)")
