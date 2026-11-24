import sys
from logging.config import fileConfig
from pathlib import Path

# Rend le paquet "app" importable même quand Alembic est lancé depuis un autre dossier
sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

from alembic import context
from sqlalchemy import engine_from_config, pool

from app.core.config import get_settings
from app.db.base import Base
from app.db.session import build_engine

# Importe les modèles pour que Base.metadata connaisse toutes les tables
import app.models.content  # noqa: F401
import app.models.session  # noqa: F401

config = context.config

if config.config_file_name is not None:
    fileConfig(config.config_file_name)

target_metadata = Base.metadata


def run_migrations_offline() -> None:
    """Génère le SQL sans connexion (utile pour la revue en production)."""
    url = get_settings().database_url
    context.configure(url=url, target_metadata=target_metadata, literal_binds=True, render_as_batch=True)
    with context.begin_transaction():
        context.run_migrations()


def run_migrations_online() -> None:
    """Applique les migrations sur la base configurée (DATABASE_URL)."""
    engine = build_engine(get_settings().database_url)
    with engine.connect() as connection:
        # render_as_batch : requis par SQLite pour modifier des tables existantes
        context.configure(connection=connection, target_metadata=target_metadata, render_as_batch=True)
        with context.begin_transaction():
            context.run_migrations()


if context.is_offline_mode():
    run_migrations_offline()
else:
    run_migrations_online()
