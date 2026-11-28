from fastapi import Depends, Request
from sqlalchemy.orm import Session

from app.core.config import Settings, get_settings
from app.core.errors import ApiError
from app.db.session import get_db
from app.dependencies.member import CSRF_HEADER
from app.models.session import MemberSession
from app.services.member_auth_service import find_valid_session


def get_current_admin_session(
    request: Request,
    db: Session = Depends(get_db),
    settings: Settings = Depends(get_settings),
) -> MemberSession:
    """
    Exige une session administrateur valide (rôle 'admin', cookie dédié).
    Une session adhérent ne donne jamais accès à l'administration.
    """
    token = request.cookies.get(settings.admin_cookie_name)
    session = find_valid_session(db, settings, token, role="admin")
    if session is None:
        raise ApiError(401, "unauthenticated", "Connexion administrateur requise.")
    return session


def require_admin_csrf(
    request: Request,
    session: MemberSession = Depends(get_current_admin_session),
) -> MemberSession:
    """Protection CSRF obligatoire pour toute écriture (POST, PUT, DELETE)."""
    provided = request.headers.get(CSRF_HEADER, "")
    if not provided or provided != session.csrf_token:
        raise ApiError(403, "csrf_invalid", "Requête refusée : jeton de sécurité invalide.")
    return session
