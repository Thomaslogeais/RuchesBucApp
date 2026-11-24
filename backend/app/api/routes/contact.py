from fastapi import APIRouter, Depends, Request, status

from app.core.config import Settings, get_settings
from app.core.limiter import limiter
from app.schemas.contact import ContactAcceptedOut, ContactIn, MembershipIn
from app.services.contact_service import ContactService
from app.services.email_service import EmailService

router = APIRouter()


def get_contact_service(settings: Settings = Depends(get_settings)) -> ContactService:
    return ContactService(EmailService(settings))


@router.post(
    "",
    status_code=status.HTTP_200_OK,
    response_model=ContactAcceptedOut,
    responses={
        422: {"description": "Données invalides"},
        429: {"description": "Trop de demandes"},
        502: {"description": "L'envoi a échoué"},
        503: {"description": "Service d'envoi non configuré"},
    },
)
@limiter.limit(lambda: get_settings().contact_rate_limit)
def post_contact(
    request: Request,  # requis par slowapi
    data: ContactIn,
    service: ContactService = Depends(get_contact_service),
) -> ContactAcceptedOut:
    """
    Envoie un message de contact. Répond 'sent' uniquement si l'e-mail a été transmis.
    Sans configuration d'envoi, répond 503 : aucun faux succès n'est jamais renvoyé.
    """
    service.send_contact(data)
    return ContactAcceptedOut(status="sent")


@router.post(
    "/membership",
    response_model=ContactAcceptedOut,
    responses={
        422: {"description": "Données invalides"},
        429: {"description": "Trop de demandes"},
        502: {"description": "L'envoi a échoué"},
        503: {"description": "Service d'envoi non configuré"},
    },
)
@limiter.limit(lambda: get_settings().contact_rate_limit)
def post_membership(
    request: Request,  # requis par slowapi
    data: MembershipIn,
    service: ContactService = Depends(get_contact_service),
) -> ContactAcceptedOut:
    service.send_membership(data)
    return ContactAcceptedOut(status="sent")
