import sys
import os
import json
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

from database import SessionLocal
from models.enigma import GameEnigma
from models.logic import GameLogic
from models.quiz import GameQuiz

def seed_games():
    db = SessionLocal()
    try:
        if db.query(GameEnigma).count() == 0:
            print("Populating Enigmas...")
            enigmas = [
                {"question": "Sempre estou faminto, devo sempre ser alimentado. O dedo que toco, logo se tornará vermelho. O que sou eu?", "answer": "O Fogo"},
                {"question": "Tenho cidades, mas não tenho casas. Tenho montanhas, mas não tenho árvores. Tenho água, mas não tenho peixes. O que sou eu?", "answer": "Um Mapa"},
                {"question": "Quanto mais você tira de mim, maior eu fico. O que sou eu?", "answer": "Um Buraco"}
            ]
            for e in enigmas:
                db.add(GameEnigma(**e))
                
        if db.query(GameLogic).count() == 0:
            print("Populating Logics...")
            logics = [
                {"question": "Um homem olha para uma fotografia e diz: 'Irmãos e irmãs, eu não tenho. Mas o pai deste homem é filho do meu pai.' Quem está na fotografia?", "answer": "O filho dele", "correct_answers": ["o filho dele", "filho dele", "seu filho"]},
                {"question": "Você está numa corrida e ultrapassa o segundo colocado. Em que posição você está agora?", "answer": "Em segundo lugar", "correct_answers": ["segundo", "segundo lugar", "em segundo lugar"]},
                {"question": "O que vem uma vez em um minuto, duas vezes em um momento, mas nunca em mil anos?", "answer": "A letra M", "correct_answers": ["m", "letra m", "a letra m"]}
            ]
            for l in logics:
                db.add(GameLogic(**l))
                
        if db.query(GameQuiz).count() == 0:
            print("Populating Quizzes...")
            quizzes = [
                {"question": "Qual foi o primeiro planeta a ser descoberto usando um telescópio?", "options": ["Marte", "Netuno", "Urano", "Júpiter"], "correct_option": "C", "explanation": "Urano (Descoberto por William Herschel em 1781)"},
                {"question": "Qual foi a primeira vacina desenvolvida no mundo?", "options": ["Raiva", "Varíola", "Poliomielite", "Tétano"], "correct_option": "B", "explanation": "A vacina contra a varíola foi desenvolvida por Edward Jenner em 1796."},
                {"question": "Quem escreveu a obra clássica 'A Divina Comédia'?", "options": ["Homero", "Dante Alighieri", "Virgílio", "William Shakespeare"], "correct_option": "B", "explanation": "Escrita por Dante Alighieri no século XIV."}
            ]
            for q in quizzes:
                db.add(GameQuiz(**q))
                
        db.commit()
        print("Database seeded successfully!")
    except Exception as e:
        print(f"Error seeding database: {e}")
        db.rollback()
    finally:
        db.close()

if __name__ == "__main__":
    seed_games()
