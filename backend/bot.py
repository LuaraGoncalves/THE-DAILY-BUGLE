import re

def simple_nlp_response(user_input):
    user_input = user_input.lower()
    
    if "notícia" in user_input or "últimas" in user_input:
        return "Buscando as últimas notícias para você...", "scrape_news"
    
    elif "oi" in user_input or "olá" in user_input:
        return "Olá! Em que posso ajudar?", None
    
    elif "tchau" in user_input:
        return "Até logo!", None
    
    else:
        return "Desculpe, não entendi. Pode reformular?", None
