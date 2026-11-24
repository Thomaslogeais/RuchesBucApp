import logging

from app.core.config import Settings

# Champs qui ne doivent jamais apparaître dans les journaux
SENSITIVE_KEYS = ("password", "secret", "token", "email", "phone", "address", "message", "smtp")


class RedactingFilter(logging.Filter):
    """
    Filet de sécurité : masque les champs sensibles si un message les contient.
    Le code applicatif ne doit de toute façon journaliser que des identifiants et des types d'erreurs.
    """

    def filter(self, record: logging.LogRecord) -> bool:
        text = record.getMessage().lower()
        if any(key in text for key in SENSITIVE_KEYS):
            record.msg = "[message masqué : contient potentiellement des données personnelles]"
            record.args = ()
        return True


def configure_logging(settings: Settings) -> None:
    level = getattr(logging, settings.log_level.upper(), logging.INFO)
    handler = logging.StreamHandler()
    handler.setFormatter(logging.Formatter("%(asctime)s %(levelname)s %(name)s — %(message)s"))
    handler.addFilter(RedactingFilter())

    root = logging.getLogger()
    root.handlers.clear()
    root.addHandler(handler)
    root.setLevel(level)
