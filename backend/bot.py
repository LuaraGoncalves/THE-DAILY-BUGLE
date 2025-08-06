# Este arquivo foi mantido apenas como referência.
# Optei por usar a função `simple_nlp_response` de outro módulo (`simple_nlp_response.py`)
# para tornar a arquitetura mais modular e reutilizável.
# 
# O código abaixo foi meu primeiro protótipo para lidar com entrada de usuário
# com normalização e identificação de intenção básica usando NLP simples.
# 
# Decidi manter este exemplo comentado para fins demonstrativos.

# import re
# import unidecode
# from textblob import TextBlob

# def normalize_text(text):
#     # Converte para minúsculas
#     text = text.lower()

#     # Remove acentos
#     text = unidecode.unidecode(text)

#     # Remove caracteres especiais
#     text = re.sub(r"[^a-zA-Z0-9\s]", "", text)

#     # Corrige ortografia (usando TextBlob)
#     blob = TextBlob(text)
#     corrected = str(blob.correct())

#     return corrected.strip()

# def chatbot_response(user_input):
#     # Normaliza o texto do usuário
#     normalized = normalize_text(user_input)

#     # Verifica as intenções básicas
#     if "noticia" in normalized or "ultimas" in normalized:
#         return "Buscando as últimas notícias para você...", "scrape_news"

#     elif "oi" in normalized or "ola" in normalized:
#         return "Olá! Em que posso ajudar?", None

#     elif "tchau" in normalized or "ate" in normalized:
#         return "Até logo!", None

#     elif "politica" in normalized:
#         return "Buscando notícias de política...", "scrape_news_politica"

#     elif "tecnologia" in normalized:
#         return "Buscando notícias de tecnologia...", "scrape_news_tecnologia"

#     elif "esporte" in normalized or "futebol" in normalized:
#         return "Buscando notícias de esportes...", "scrape_news_esportes"

#     else:
#         return "Desculpe, não entendi. Pode reformular?", None
