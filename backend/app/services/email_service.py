import logging
import smtplib
from email.message import EmailMessage

from app.core.config import Settings

logger = logging.getLogger(__name__)


class EmailNotConfiguredError(RuntimeError):
    """Le service d'envoi n'est pas configuré : aucun e-mail ne peut partir."""


class EmailDeliveryError(RuntimeError):
    """L'envoi a été tenté mais a échoué côté fournisseur."""


class EmailService:
    """
    Envoi d'e-mails via SMTP, configuré par variables d'environnement.
    Règle : sans configuration complète, on lève une erreur explicite,
    jamais un succès simulé.
    """

    def __init__(self, settings: Settings) -> None:
        self._settings = settings

    @property
    def is_configured(self) -> bool:
        return self._settings.email_configured

    def send(self, *, subject: str, body: str, reply_to: str | None = None) -> None:
        if not self.is_configured:
            raise EmailNotConfiguredError(
                "Le service d'envoi d'e-mails n'est pas configuré (SMTP_HOST, SMTP_FROM_ADDRESS, CONTACT_RECIPIENT_ADDRESS)."
            )

        message = EmailMessage()
        message["Subject"] = subject
        message["From"] = self._settings.smtp_from_address
        message["To"] = self._settings.contact_recipient_address
        if reply_to:
            message["Reply-To"] = reply_to
        message.set_content(body)

        try:
            with smtplib.SMTP(self._settings.smtp_host, self._settings.smtp_port, timeout=10) as smtp:
                smtp.starttls()
                if self._settings.smtp_username and self._settings.smtp_password:
                    smtp.login(self._settings.smtp_username, self._settings.smtp_password)
                smtp.send_message(message)
        except (smtplib.SMTPException, OSError) as exc:
            # On journalise le type d'erreur uniquement, jamais le contenu du message ni les identifiants
            logger.error("Échec d'envoi d'e-mail (%s)", type(exc).__name__)
            raise EmailDeliveryError("L'envoi de l'e-mail a échoué.") from exc
