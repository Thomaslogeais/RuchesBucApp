import os
from collections.abc import Iterator
from pathlib import Path

import pytest

# Configuration de test AVANT l'import de l'application : base isolée, jamais la base de développement
TEST_DB_PATH = Path(__file__).resolve().parent / ".tmp" / "test.db"
os.environ["APP_ENV"] = "test"
os.environ["DATABASE_URL"] = f"sqlite:///{TEST_DB_PATH.as_posix()}"
os.environ["CORS_ORIGINS"] = "http://localhost:5173"
os.environ["CONTACT_RATE_LIMIT"] = "1000/minute"
# Aucune configuration d'envoi en test : le service doit refuser d'envoyer
for key in ("SMTP_HOST", "SMTP_FROM_ADDRESS", "CONTACT_RECIPIENT_ADDRESS"):
    os.environ.pop(key, None)

from fastapi.testclient import TestClient  # noqa: E402
from sqlalchemy.orm import Session  # noqa: E402

from app.core.config import get_settings  # noqa: E402
from app.db.base import Base  # noqa: E402
from app.db.session import SessionLocal, engine  # noqa: E402
from app.main import create_app  # noqa: E402
from app.core.limiter import limiter  # noqa: E402

get_settings.cache_clear()


@pytest.fixture(scope="session", autouse=True)
def _prepare_database() -> Iterator[None]:
    """Crée le schéma une fois par session, sur la base de test uniquement."""
    assert "test" in str(engine.url), "Garde-fou : la base de test doit être utilisée"
    Base.metadata.drop_all(engine)
    Base.metadata.create_all(engine)
    yield
    engine.dispose()


@pytest.fixture()
def db() -> Iterator[Session]:
    """Session isolée : toutes les tables (y compris les sessions adhérents) sont vidées après chaque test."""
    session = SessionLocal()
    try:
        yield session
    finally:
        session.rollback()
        session.close()
        with engine.begin() as connection:
            for table in reversed(Base.metadata.sorted_tables):
                connection.execute(table.delete())


def _truncate_all_tables() -> None:
    with engine.begin() as connection:
        for table in reversed(Base.metadata.sorted_tables):
            connection.execute(table.delete())


@pytest.fixture(autouse=True)
def _reset_state() -> Iterator[None]:
    """
    Avant et après chaque test : limiteurs remis à zéro et toutes les tables vidées,
    y compris les sessions adhérents créées par des tests qui n'utilisent pas la fixture db.
    """
    limiter.reset()
    _truncate_all_tables()
    yield
    limiter.reset()
    _truncate_all_tables()


@pytest.fixture()
def client() -> Iterator[TestClient]:
    limiter.reset()
    app = create_app()
    with TestClient(app) as test_client:
        yield test_client
