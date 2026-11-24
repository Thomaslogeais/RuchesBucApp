from functools import lru_cache
from typing import Literal

from pydantic import Field, field_validator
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
