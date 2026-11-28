from functools import lru_cache
from typing import Literal

from pydantic import Field, field_validator, model_validator
from pydantic_settings import BaseSettings, SettingsConfigDict

Environment = Literal["development", "test", "production"]


class Settings(BaseSettings):
    """
    Configuration par environnement, chargée depuis les variables d'environnement
    ou un fichier .env (jamais versionné). Aucun secret n'a de valeur par défaut.
    """

    model_config = SettingsConfigDict(env_file=".env", env_file_encoding="utf-8", extra="ignore")

    app_env: Environment = "development"
    app_name: str = "Les Ruches de Buc API"
    app_version: str = "0.1.0"
    debug: bool = False

    # Base de données : SQLite en développement, PostgreSQL configurable en production
    database_url: str = "sqlite:///./data/ruches.db"

    # CORS : liste explicite d'origines, séparées par des virgules (aucun joker)
    cors_origins: str = "http://localhost:5173"

    # Limitation de débit du formulaire de contact (requêtes par fenêtre)
    contact_rate_limit: str = "5/minute"

    # Envoi d'e-mails : désactivé tant qu'aucun fournisseur n'est configuré
    smtp_host: str | None = None
    smtp_port: int = 587
    smtp_username: str | None = None
    smtp_password: str | None = None
    smtp_from_address: str | None = None
    contact_recipient_address: str | None = Field(default=None, description="Adresse qui reçoit les messages")

    log_level: str = "INFO"

    # ─── Espace adhérents (mot de passe partagé) ───
    # Hash Argon2id du mot de passe partagé. Jamais le mot de passe en clair.
    member_password_hash: str | None = None
    # Durée de vie d'une session (heures) et inactivité maximale (minutes)
    member_session_ttl_hours: int = Field(default=12, ge=1, le=72)
    member_session_idle_minutes: int = Field(default=60, ge=5, le=480)
    # Cookie : Secure obligatoire en production (HTTPS)
    member_cookie_name: str = "rdb_member_session"
    member_cookie_secure: bool = True
    # Fichiers privés : emplacement hors du dossier public (jamais servi statiquement)
    private_files_dir: str = "./private_files"
    # ─── Administration (rôle distinct de l'espace adhérents) ───
    # Hash Argon2id du mot de passe administrateur. Jamais de mot de passe dans le frontend.
    admin_password_hash: str | None = None
    admin_session_ttl_hours: int = Field(default=4, ge=1, le=12)
    admin_session_idle_minutes: int = Field(default=30, ge=5, le=240)
    admin_cookie_name: str = "rdb_admin_session"
    # Taille maximale d'un envoi de fichier (octets)
    upload_max_bytes: int = Field(default=10 * 1024 * 1024, ge=1024)
    # Dossier local des photos publiées (images uniquement) — stockage « local »
    public_media_dir: str = "./public_media"

    # ─── Stockage des fichiers ───
    # « local » : dossiers ci-dessus (développement). « r2 » : bucket Cloudflare R2 privé (production).
    storage_backend: Literal["local", "r2"] = "local"
    r2_account_id: str | None = None
    r2_access_key_id: str | None = None
    r2_secret_access_key: str | None = None
    r2_bucket: str | None = None

    # ─── Relais Cloudflare Pages → API ───
    # Secret partagé avec la fonction Cloudflare qui relaie /api et /media. Quand il est défini,
    # toute requête sans ce secret est refusée (sauf /api/health) : l'API n'est joignable que par le site.
    proxy_shared_secret: str | None = None
    # Limitation des tentatives de connexion
    login_rate_limit: str = "5/minute"
    login_max_failures: int = Field(default=5, ge=1, le=50)
    login_lockout_minutes: int = Field(default=15, ge=1, le=1440)

    @field_validator("cors_origins")
    @classmethod
    def _reject_wildcard(cls, value: str) -> str:
        origins = [origin.strip() for origin in value.split(",") if origin.strip()]
        if "*" in origins:
            raise ValueError("CORS : le joker '*' est interdit, listez les origines explicitement.")
        return value

    @field_validator("database_url")
    @classmethod
    def _normalize_database_url(cls, value: str) -> str:
        """
        Render et d'autres hébergeurs fournissent 'postgres://' ou 'postgresql://'.
        SQLAlchemy avec le driver psycopg attend 'postgresql+psycopg://'.
        """
        if value.startswith("postgres://"):
            return "postgresql+psycopg://" + value[len("postgres://"):]
        if value.startswith("postgresql://"):
            return "postgresql+psycopg://" + value[len("postgresql://"):]
        return value

    @model_validator(mode="after")
    def _enforce_production_safety(self) -> "Settings":
        """
        En production, l'application refuse de démarrer si une protection est désactivée.
        Ce garde-fou évite une mise en ligne accidentelle avec une configuration de développement.
        """
        if self.app_env != "production":
            return self
        problems: list[str] = []
        if not self.member_cookie_secure:
            problems.append("MEMBER_COOKIE_SECURE doit être true en production")
        if not self.admin_password_hash:
            problems.append("ADMIN_PASSWORD_HASH est requis en production")
        if not self.member_password_hash:
            problems.append("MEMBER_PASSWORD_HASH est requis en production")
        if not self.cors_origin_list or any(o.startswith("http://") for o in self.cors_origin_list):
            problems.append("CORS_ORIGINS doit lister des origines HTTPS uniquement")
        if "sqlite" in self.database_url:
            problems.append("DATABASE_URL doit pointer vers PostgreSQL en production")
        if self.storage_backend != "r2":
            problems.append("STORAGE_BACKEND doit valoir r2 en production (le disque du serveur n'est pas conservé)")
        elif not all([self.r2_account_id, self.r2_access_key_id, self.r2_secret_access_key, self.r2_bucket]):
            problems.append("R2_ACCOUNT_ID, R2_ACCESS_KEY_ID, R2_SECRET_ACCESS_KEY et R2_BUCKET sont requis")
        if not self.proxy_shared_secret or len(self.proxy_shared_secret) < 32:
            problems.append("PROXY_SHARED_SECRET (32 caractères minimum) est requis en production")
        if problems:
            raise ValueError("Configuration de production invalide : " + " ; ".join(problems))
        return self

    @property
    def cors_origin_list(self) -> list[str]:
        return [origin.strip() for origin in self.cors_origins.split(",") if origin.strip()]

    @property
    def email_configured(self) -> bool:
        """Vrai seulement si toutes les informations d'envoi sont présentes."""
        return all(
            [self.smtp_host, self.smtp_from_address, self.contact_recipient_address],
        )


@lru_cache
def get_settings() -> Settings:
    return Settings()
