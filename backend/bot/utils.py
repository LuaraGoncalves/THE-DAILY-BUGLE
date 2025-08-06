# backend/bot/utils.py
import re
import unidecode
from textblob import TextBlob

def normalize_text(text):
    text = text.lower()
    text = unidecode.unidecode(text)
    text = re.sub(r"[^a-zA-Z0-9\s]", "", text)
    blob = TextBlob(text)
    corrected = str(blob.correct())
    return corrected.strip()

