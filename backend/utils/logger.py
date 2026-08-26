import logging
from logging.handlers import RotatingFileHandler
import os

BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
LOG_DIR = os.path.join(BASE_DIR, "logs")
os.makedirs(LOG_DIR, exist_ok=True)

import json
from datetime import datetime
import traceback

class StructuredJsonFormatter(logging.Formatter):
    """Formatador personalizado que converte todos os logs para JSON limpo."""
    def format(self, record):
        log_record = {
            "timestamp": datetime.fromtimestamp(record.created).isoformat(),
            "level": record.levelname,
            "message": record.getMessage(),
            "logger_name": record.name,
            "module": record.module,
            "funcName": record.funcName,
            "line": record.lineno
        }

        # Se houver um dict em "extra" no momento do log, adiciona na raiz
        if hasattr(record, 'extra_data') and isinstance(record.extra_data, dict):
            log_record.update(record.extra_data)

        # Se houver erro de exceção no log, vamos formatar bonitinho ao invés de jogar solto
        if record.exc_info:
            log_record["exception"] = record.exc_info[0].__name__ if record.exc_info[0] else "Exception"
            log_record["error_msg"] = str(record.exc_info[1])
            # Se for crítico, você pode habilitar o traceback aqui. 
            # Deixando de fora por padrão para não poluir demais, ou gravar só as ultimas 3 linhas:
            log_record["traceback"] = "".join(traceback.format_exception(*record.exc_info)).split('\n')[-4:]

        return json.dumps(log_record, ensure_ascii=False)

# Configura o Logger principal
logger = logging.getLogger("app_logger")
logger.setLevel(logging.INFO)

# Evita que o logger duplique mensagens se for chamado várias vezes
if not logger.handlers:
    json_formatter = StructuredJsonFormatter()

    # 1. Handler para o arquivo de log geral (app.log) - Máximo 5MB por arquivo, guarda os 3 últimos
    app_handler = RotatingFileHandler(
        os.path.join(LOG_DIR, "app.log"),
        maxBytes=5 * 1024 * 1024, 
        backupCount=3,
        encoding='utf-8'
    )
    app_handler.setLevel(logging.INFO)
    app_handler.setFormatter(json_formatter)

    # 2. Handler para o arquivo de erros (error.log) - Guarda APENAS os erros (WARNING/ERROR/CRITICAL)
    error_handler = RotatingFileHandler(
        os.path.join(LOG_DIR, "error.log"),
        maxBytes=5 * 1024 * 1024, 
        backupCount=3,
        encoding='utf-8'
    )
    error_handler.setLevel(logging.WARNING)
    error_handler.setFormatter(json_formatter)

    # 3. StreamHandler para continuar printando no terminal (Console) - Console fica mais legível
    console_handler = logging.StreamHandler()
    console_handler.setLevel(logging.INFO)
    console_formatter = logging.Formatter('%(asctime)s - [%(levelname)s] - %(message)s')
    console_handler.setFormatter(console_formatter)

    # Adiciona todos os handlers ao logger
    logger.addHandler(app_handler)
    logger.addHandler(error_handler)
    logger.addHandler(console_handler)
