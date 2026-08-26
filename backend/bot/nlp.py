from .utils import normalize_text
from .keywords import KEYWORD_CATEGORIES

HELP_TEXT = (
    "Posso buscar notícias para você. Tente pedir por: geral, urgente, política, "
    "economia, tecnologia ou esportes."
)

GREETINGS = {"oi", "ola", "olá", "bom dia", "boa tarde", "boa noite"}

def simple_nlp_response(user_input):
    normalized_input = normalize_text(user_input)
    input_words = set(normalized_input.split())
    print(f"[DEBUG] Normalized Input Words: {input_words}")

    if not normalized_input:
        return "Digite um tema para eu procurar notícias.", None, None

    if normalized_input in GREETINGS:
        return f"Olá! {HELP_TEXT}", None, None

    if any(word in input_words for word in {"ajuda", "help", "opcoes", "opções"}):
        return HELP_TEXT, None, None

    scores = {category: 0 for category in KEYWORD_CATEGORIES}
    
    # Itera sobre cada categoria e suas palavras-chave
    for category, keywords in KEYWORD_CATEGORIES.items():
        for keyword in keywords:
            # Transforma a palavra-chave em um conjunto de palavras
            keyword_words = set(keyword.split())
            # Verifica se todas as palavras da palavra-chave estão na entrada
            if keyword_words.issubset(input_words):
                # A pontuação é baseada no número de palavras na palavra-chave correspondente
                scores[category] += len(keyword_words)
    
    print(f"[DEBUG] Keyword Scores: {scores}")

    # Encontra a categoria com a maior pontuação
    if any(s > 0 for s in scores.values()):
        best_category = max(scores, key=scores.get)
        if scores[best_category] > 0:
            print(f"[DEBUG] Best Match: '{best_category}' with score {scores[best_category]}")
            return f"Buscando notícias sobre {best_category}...", "scrape_news", best_category

    # Fallback
    if "noticia" in input_words or "noticias" in input_words or "news" in input_words:
        return f"Sobre qual tema você gostaria de ver as notícias? {HELP_TEXT}", "clarify_news", None

    return f"Desculpe, não entendi. {HELP_TEXT}", None, None
