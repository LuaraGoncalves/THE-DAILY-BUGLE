"""Envio de e-mails via API do Resend. Sem chave configurada, o código aparece no terminal."""
import requests

from app.core.config import settings
from app.core.logging import logger

RESEND_URL = "https://api.resend.com/emails"


def send_verification_code(to_email: str, code: str) -> bool:
    if not settings.email_enabled:
        # Modo de desenvolvimento: mostra o código no terminal em vez de enviar
        logger.info(f"[EMAIL MOCK] Para: {to_email} | Código: {code}")
        return True

    payload = {
        "from": f"The Daily Bugle <{settings.email_from}>",
        "to": [to_email],
        "subject": "The Daily Bugle - Código de Verificação",
        "html": (
            "<p>Olá, leitor!</p>"
            f"<p>Seu código de validação para acessar a redação é: <strong>{code}</strong></p>"
            "<p>Ele vale por 15 minutos.</p>"
        ),
    }
    try:
        response = requests.post(
            RESEND_URL,
            headers={"Authorization": f"Bearer {settings.email_api_key}"},
            json=payload,
            timeout=10,
        )
    except requests.RequestException as exc:
        logger.error(f"Falha de conexão ao enviar e-mail para {to_email}: {exc}")
        return False

    if response.status_code in (200, 201):
        logger.info(f"E-mail de verificação enviado para {to_email}")
        return True
    logger.error(f"API de e-mail recusou o envio ({response.status_code}): {response.text}")
    return False
