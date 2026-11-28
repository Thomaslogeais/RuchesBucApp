from fastapi import APIRouter, Depends, Request, Response
from pydantic import BaseModel, ConfigDict, Field
from sqlalchemy.orm import Session

from app.core.client_ip import get_client_ip
from app.core.config import Settings, get_settings
from app.core.errors import ApiError
from app.core.limiter import limiter
from app.db.session import get_db
from app.dependencies.member import get_current_member_session
from app.models.session import MemberSession
from app.services.member_auth_service import LoginRejectedError, find_valid_session, login, logout

router = APIRouter()


class LoginIn(BaseModel):
    model_config = ConfigDict(extra="forbid")
    # Longueur bornée : protège contre les mots de passe démesurés (coût Argon2)
    password: str = Field(min_length=1, max_length=256)


class SessionOut(BaseModel):
    authenticated: bool
    csrf_token: str | None = None
    expires_at: str | None = None


def _client_key(request: Request) -> str:
    """Clé de limitation : adresse IP du client, hachée pour ne pas stocker d'IP en clair."""
    import hashlib

    host = get_client_ip(request)
    return hashlib.sha256(host.encode("utf-8")).hexdigest()[:64]


def _set_session_cookie(response: Response, token: str, settings: Settings) -> None:
    response.set_cookie(
        key=settings.member_cookie_name,
        value=token,
        httponly=True,
        secure=settings.member_cookie_secure,
        samesite="strict",
        path="/api",
        max_age=settings.member_session_ttl_hours * 3600,
    )


def _clear_session_cookie(response: Response, settings: Settings) -> None:
    response.delete_cookie(
        key=settings.member_cookie_name,
        path="/api",
        httponly=True,
        secure=settings.member_cookie_secure,
        samesite="strict",
    )


@router.post("/member/login", response_model=SessionOut)
@limiter.limit(lambda: get_settings().login_rate_limit)
def member_login(
    request: Request,
    payload: LoginIn,
    response: Response,
    db: Session = Depends(get_db),
    settings: Settings = Depends(get_settings),
) -> SessionOut:
    try:
        issued = login(db, settings, payload.password, _client_key(request))
    except LoginRejectedError as exc:
        # Erreur identique pour tout échec : mot de passe faux, verrouillé, ou hash absent
        raise ApiError(401, "login_failed", str(exc)) from exc

    _set_session_cookie(response, issued.token, settings)
    return SessionOut(
        authenticated=True,
        csrf_token=issued.csrf_token,
        expires_at=issued.expires_at.isoformat(),
    )


@router.post("/member/logout", response_model=SessionOut)
def member_logout(
    request: Request,
    response: Response,
    db: Session = Depends(get_db),
    settings: Settings = Depends(get_settings),
) -> SessionOut:
    # Révocation côté serveur, puis suppression du cookie côté navigateur
    logout(db, request.cookies.get(settings.member_cookie_name))
    _clear_session_cookie(response, settings)
    return SessionOut(authenticated=False)


@router.get("/member/session", response_model=SessionOut)
def member_session(
    request: Request,
    response: Response,
    db: Session = Depends(get_db),
    settings: Settings = Depends(get_settings),
) -> SessionOut:
    """
    Indique si la session est valide. Sans session : 200 avec authenticated=false
    (ce n'est pas une erreur, le frontend affiche simplement la page de connexion).
    Toujours non mis en cache.
    """
    response.headers["Cache-Control"] = "no-store"
    session = find_valid_session(db, settings, request.cookies.get(settings.member_cookie_name))
    if session is None:
        return SessionOut(authenticated=False)
    return SessionOut(
        authenticated=True,
        csrf_token=session.csrf_token,
        expires_at=session.expires_at.isoformat(),
    )
