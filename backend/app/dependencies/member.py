from fastapi import Depends, Request
from sqlalchemy.orm import Session

from app.core.config import Settings, get_settings
from app.core.errors import ApiError
from app.db.session import get_db
from app.models.session import MemberSession
from app.services.member_auth_service import find_valid_session

CSRF_HEADER = "X-CSRF-Token"


def get_current_member_session(
    request: Request,
    db: Session = Depends(get_db),
    settings: Settings = Depends(get_settings),
) -> MemberSession:
    """
    Exige une session adhérent valide. À appliquer à chaque route privée :
    l'autorisation est vérifiée à chaque requête, jamais dans le frontend.
    """
    token = request.cookies.get(settings.member_cookie_name)
    session = find_valid_session(db, settings, token)
    if session is None:
        raise ApiError(401, "unauthenticated", "Vous devez être connecté pour accéder à cette ressource.")
    return session


def require_csrf(
    request: Request,
    session: MemberSession = Depends(get_current_member_session),
) -> MemberSession:
    """
    Protection CSRF pour les requêtes qui modifient l'état (POST).
    Le jeton CSRF est lié à la session et renvoyé dans un en-tête personnalisé
    qu'un site tiers ne peut pas poser.
    """
    provided = request.headers.get(CSRF_HEADER, "")
    if not provided or provided != session.csrf_token:
        raise ApiError(403, "csrf_invalid", "Requête refusée : jeton de sécurité invalide.")
    return session
