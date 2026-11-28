from datetime import datetime

from sqlalchemy import DateTime, Integer, String
from sqlalchemy.orm import Mapped, mapped_column

from app.db.base import Base


class MemberSession(Base):
    """
    Session de l'espace adhérents.
    Seule l'empreinte SHA-256 du jeton est stockée : une fuite de la base ne permet
    pas de rejouer une session. Le jeton brut n'existe que dans le cookie du navigateur.
    """

    __tablename__ = "member_sessions"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    token_hash: Mapped[str] = mapped_column(String(64), unique=True, nullable=False, index=True)
    csrf_token: Mapped[str] = mapped_column(String(64), nullable=False)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), nullable=False)
    last_seen_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), nullable=False)
    expires_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), nullable=False)
    revoked_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)
    # Version du mot de passe au moment de la connexion : changer le mot de passe invalide la session
    password_version: Mapped[int] = mapped_column(Integer, nullable=False)
    # Rôle isolé : une session admin n'ouvre jamais l'espace adhérents, et inversement
    role: Mapped[str] = mapped_column(String(16), nullable=False, default="member", index=True)


class MemberAuthState(Base):
    """
    Compteur de version du mot de passe partagé (une seule ligne, id = 1).
    Incrémenté à chaque rotation : toutes les sessions antérieures deviennent invalides.
    """

    __tablename__ = "member_auth_state"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    password_version: Mapped[int] = mapped_column(Integer, nullable=False, default=1)


class LoginAttempt(Base):
    """Échecs de connexion récents, par adresse IP (verrouillage temporaire)."""

    __tablename__ = "login_attempts"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    client_key: Mapped[str] = mapped_column(String(64), unique=True, nullable=False, index=True)
    failures: Mapped[int] = mapped_column(Integer, nullable=False, default=0)
    locked_until: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)
