"""Utilitários de texto."""
import re
import unidecode

def normalize_text(text):
    text = text.lower()
    text = unidecode.unidecode(text)
    text = re.sub(r"[^a-zA-Z0-9\s]", "", text)
    return text.strip()
