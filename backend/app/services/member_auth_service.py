import hashlib
from dataclasses import dataclass
from datetime import datetime, timedelta, timezone

from sqlalchemy import select, update
from sqlalchemy.orm import Session

from app.core.config import Settings
from app.core.security import generate_csrf_token, generate_session_token, verify_password
from app.models.session import LoginAttempt, MemberAuthState, MemberSession

# Message unique pour tout échec de connexion : aucune indication sur la cause exacte
GENERIC_LOGIN_ERROR = "Mot de passe incorrect ou accès temporairement bloqué."


class LoginRejectedError(Exception):
    """Connexion refusée. Le message est volontairement générique."""


@dataclass(frozen=True)
class IssuedSession:
    token: str
    csrf_token: str
    expires_at: datetime


def _now() -> datetime:
    return datetime.now(timezone.utc)


def _as_utc(value: datetime) -> datetime:
    # SQLite restitue les datetimes sans fuseau : on les considère en UTC
    return value if value.tzinfo is not None else value.replace(tzinfo=timezone.utc)


def hash_token(token: str) -> str:
    """Empreinte SHA-256 du jeton de session : seul ce résultat est stocké."""
    return hashlib.sha256(token.encode("utf-8")).hexdigest()


def get_password_version(db: Session) -> int:
    state = db.get(MemberAuthState, 1)
    if state is None:
        state = MemberAuthState(id=1, password_version=1)
        db.add(state)
        db.commit()
    return state.password_version


def rotate_password_version(db: Session) -> int:
    """
    Rotation du mot de passe partagé : incrémente la version et révoque toutes les sessions.
    À appeler après un changement de mot de passe (hash mis à jour dans la configuration).
    """
    version = get_password_version(db) + 1
    db.execute(update(MemberAuthState).where(MemberAuthState.id == 1).values(password_version=version))
    db.execute(update(MemberSession).where(MemberSession.revoked_at.is_(None)).values(revoked_at=_now()))
    db.commit()
    return version


def _check_lockout(db: Session, client_key: str, settings: Settings) -> None:
    attempt = db.scalars(select(LoginAttempt).where(LoginAttempt.client_key == client_key)).first()
    if attempt and attempt.locked_until and _as_utc(attempt.locked_until) > _now():
        raise LoginRejectedError(GENERIC_LOGIN_ERROR)


def _record_failure(db: Session, client_key: str, settings: Settings) -> None:
    attempt = db.scalars(select(LoginAttempt).where(LoginAttempt.client_key == client_key)).first()
    if attempt is None:
        attempt = LoginAttempt(client_key=client_key, failures=0)
        db.add(attempt)
    attempt.failures += 1
    if attempt.failures >= settings.login_max_failures:
        attempt.locked_until = _now() + timedelta(minutes=settings.login_lockout_minutes)
        attempt.failures = 0
    db.commit()


def _reset_failures(db: Session, client_key: str) -> None:
    attempt = db.scalars(select(LoginAttempt).where(LoginAttempt.client_key == client_key)).first()
    if attempt is not None:
        attempt.failures = 0
        attempt.locked_until = None
        db.commit()


def login(db: Session, settings: Settings, password: str, client_key: str) -> IssuedSession:
    """
    Vérifie le mot de passe partagé et crée une session serveur.
    Lève LoginRejectedError avec un message générique dans tous les cas d'échec.
    """
    _check_lockout(db, client_key, settings)

    if not verify_password(settings.member_password_hash, password):
        _record_failure(db, client_key, settings)
        raise LoginRejectedError(GENERIC_LOGIN_ERROR)

    _reset_failures(db, client_key)

    token = generate_session_token()
    csrf = generate_csrf_token()
    now = _now()
    expires = now + timedelta(hours=settings.member_session_ttl_hours)
    db.add(
        MemberSession(
            token_hash=hash_token(token),
            csrf_token=csrf,
            created_at=now,
            last_seen_at=now,
            expires_at=expires,
            password_version=get_password_version(db),
        )
    )
    db.commit()
    return IssuedSession(token=token, csrf_token=csrf, expires_at=expires)


def login_admin(db: Session, settings: Settings, password: str, client_key: str) -> IssuedSession:
    """
    Connexion administrateur : même mécanisme que l'espace adhérents (Argon2id, verrouillage,
    session serveur), mais avec son propre hash, son propre cookie et une durée plus courte.
    """
    _check_lockout(db, client_key, settings)
    if not verify_password(settings.admin_password_hash, password):
        _record_failure(db, client_key, settings)
        raise LoginRejectedError(GENERIC_LOGIN_ERROR)
    _reset_failures(db, client_key)

    token = generate_session_token()
    csrf = generate_csrf_token()
    now = _now()
    expires = now + timedelta(hours=settings.admin_session_ttl_hours)
    db.add(
        MemberSession(
            token_hash=hash_token(token),
            csrf_token=csrf,
            created_at=now,
            last_seen_at=now,
            expires_at=expires,
            password_version=get_password_version(db),
            role="admin",
        )
    )
    db.commit()
    return IssuedSession(token=token, csrf_token=csrf, expires_at=expires)


def find_valid_session(db: Session, settings: Settings, token: str | None, role: str = "member") -> MemberSession | None:
    """
    Retourne la session si elle est valide : non révoquée, non expirée, non inactive,
    et créée avec la version courante du mot de passe. Sinon None.
    """
    if not token:
        return None
    session = db.scalars(select(MemberSession).where(MemberSession.token_hash == hash_token(token))).first()
    if session is None or session.revoked_at is not None or session.role != role:
        return None

    now = _now()
    if _as_utc(session.expires_at) <= now:
        return None
    idle_minutes = settings.admin_session_idle_minutes if role == "admin" else settings.member_session_idle_minutes
    idle_limit = _as_utc(session.last_seen_at) + timedelta(minutes=idle_minutes)
    if idle_limit <= now:
        return None
    if session.password_version != get_password_version(db):
        return None

    # Glissement de l'inactivité : une session active reste ouverte
    session.last_seen_at = now
    db.commit()
    return session


def logout(db: Session, token: str | None) -> None:
    """Révoque la session courante. Sans effet si le jeton est inconnu (réponse identique)."""
    if not token:
        return
    session = db.scalars(select(MemberSession).where(MemberSession.token_hash == hash_token(token))).first()
    if session is not None and session.revoked_at is None:
        session.revoked_at = _now()
        db.commit()
