from .utils import normalize_text
from .keywords import KEYWORD_CATEGORIES

HELP_TEXT = (
    "Posso buscar notícias para você. Tente pedir por: geral, urgente, política, "
    "economia, tecnologia ou esportes."
)

GREETINGS = {"oi", "ola", "olá", "bom dia", "boa tarde", "boa noite"}
SEARCH_PREFIXES = (
    "noticias sobre ",
    "noticias de ",
    "noticia sobre ",
    "noticia de ",
    "buscar noticias sobre ",
    "buscar noticias de ",
    "busque noticias sobre ",
    "busque noticias de ",
    "procure noticias sobre ",
    "procure noticias de ",
    "quero noticias sobre ",
    "quero noticias de ",
)

def simple_nlp_response(user_input):
    normalized_input = normalize_text(user_input)
    input_words = set(normalized_input.split())

    if not normalized_input:
        return "Digite um tema para eu procurar notícias.", None, None

    if normalized_input in GREETINGS:
        return f"Olá! {HELP_TEXT}", None, None

    if any(word in input_words for word in {"ajuda", "help", "opcoes", "opções"}):
        return HELP_TEXT, None, None

    # Pedidos com assunto explícito devem preservar a busca completa.
    for prefix in SEARCH_PREFIXES:
        if normalized_input.startswith(prefix):
            term = normalized_input[len(prefix):].strip()
            if term:
                return f"Buscando notícias sobre {term}...", "search_news", term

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
    

    # Encontra a categoria com a maior pontuação
    if any(s > 0 for s in scores.values()):
        best_category = max(scores, key=scores.get)
        if scores[best_category] > 0:
            return f"Buscando notícias sobre {best_category}...", "scrape_news", best_category

    search_term = normalized_input
    for prefix in SEARCH_PREFIXES:
        if search_term.startswith(prefix):
            search_term = search_term.replace(prefix, "", 1).strip()
            break

    if search_term and search_term != normalized_input:
        return f"Buscando notícias recentes sobre {search_term}...", "search_news", search_term

    # Fallback para pedidos vagos de notícias, sem assunto específico.
    if "noticia" in input_words or "noticias" in input_words or "news" in input_words:
        return f"Sobre qual tema você gostaria de ver as notícias? {HELP_TEXT}", "clarify_news", None

    if search_term:
        return f"Buscando notícias recentes sobre {search_term}...", "search_news", search_term

    return f"Desculpe, não entendi. {HELP_TEXT}", None, None
