from .utils import normalize_text

def simple_nlp_response(user_input):
    user_input = normalize_text(user_input)

    # Agora use o texto normalizado para análise de intenção
    if "noticia" in user_input or "news" in user_input or "politica" in user_input or "esporte" in user_input or "tecnologia" in user_input:
        return "Claro! Buscando as últimas notícias para você...", "scrape_news"
    
    return "Desculpe, não entendi. Pode reformular?", None
