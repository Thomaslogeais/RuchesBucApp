from app.schemas.contact import ContactIn, MembershipIn
from app.services.email_service import EmailService


def _format_contact(data: ContactIn) -> str:
    phone = data.phone or "non renseigné"
    return (
        f"Nouveau message depuis le site.\n\n"
        f"Nom : {data.last_name}\n"
        f"Prénom : {data.first_name}\n"
        f"E-mail : {data.email}\n"
        f"Téléphone : {phone}\n"
        f"Objet : {data.subject}\n\n"
        f"{data.message}\n"
    )


def _format_membership(data: MembershipIn) -> str:
    return (
        "Nouvelle demande d'adhésion depuis le site (à étudier par le bureau).\n\n"
        f"Nom : {data.last_name}\n"
        f"Prénom : {data.first_name}\n"
        f"Adresse : {data.address}\n"
        f"E-mail : {data.email}\n"
        f"Téléphone : {data.phone}\n\n"
        f"{data.message}\n"
    )


class ContactService:
    """Orchestre l'envoi des messages de contact et de demandes d'adhésion."""

    def __init__(self, email_service: EmailService) -> None:
        self._email = email_service

    def send_contact(self, data: ContactIn) -> None:
        # Lève EmailNotConfiguredError ou EmailDeliveryError : jamais de faux succès
        self._email.send(
            subject=f"[Site] Contact — {data.subject}",
            body=_format_contact(data),
            reply_to=data.email,
        )

    def send_membership(self, data: MembershipIn) -> None:
        self._email.send(
            subject="[Site] Demande d'adhésion",
            body=_format_membership(data),
            reply_to=data.email,
        )
