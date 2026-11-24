import os
from collections.abc import Iterator

import pytest
from fastapi.testclient import TestClient

from app.core.config import get_settings
from app.core.limiter import limiter
from app.main import create_app

VALID_CONTACT = {
    "last_name": "Dupont",
    "first_name": "Jeanne",
    "email": "jeanne@exemple.fr",
    "phone": "0612345678",
    "subject": "information",
    "message": "Bonjour, je souhaiterais en savoir plus.",
    "consent": True,
}


@pytest.fixture()
def strict_client(monkeypatch: pytest.MonkeyPatch) -> Iterator[TestClient]:
    """Client dont la limite de débit du contact est volontairement basse (2 par minute)."""
    monkeypatch.setenv("CONTACT_RATE_LIMIT", "2/minute")
    get_settings.cache_clear()
    limiter.reset()
    app = create_app()
    with TestClient(app) as test_client:
        yield test_client
    get_settings.cache_clear()
    monkeypatch.delenv("CONTACT_RATE_LIMIT", raising=False)
    os.environ.pop("CONTACT_RATE_LIMIT", None)


def test_contact_renvoie_429_au_dela_de_la_limite(strict_client: TestClient) -> None:
    statuses = [strict_client.post("/api/contact", json=VALID_CONTACT).status_code for _ in range(3)]
    # Les deux premières requêtes passent la limite de débit (puis 503 faute d'e-mail configuré)
    assert statuses[0] != 429
    assert statuses[1] != 429
    assert statuses[2] == 429
