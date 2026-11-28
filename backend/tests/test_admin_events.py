from pathlib import Path

import pytest
from fastapi.testclient import TestClient
from sqlalchemy.orm import Session

from app.core.config import get_settings
from app.core.security import hash_password
from app.models.content import Event

ADMIN_PASSWORD = "admin-mot-de-passe-test-tres-long-456"

FORUM = {
    "title": "Forum des associations",
    "description": "Stand de l'association.",
    "start_date": "2027-09-04",
    "location": "Buc",
    "category": "forum",
}


@pytest.fixture()
def admin_env(monkeypatch: pytest.MonkeyPatch, tmp_path: Path) -> None:
    settings = get_settings()
    monkeypatch.setattr(settings, "admin_password_hash", hash_password(ADMIN_PASSWORD), raising=False)
    monkeypatch.setattr(settings, "member_cookie_secure", False, raising=False)


def _csrf(client: TestClient) -> dict[str, str]:
    response = client.post("/api/admin/login", json={"password": ADMIN_PASSWORD})
    assert response.status_code == 200, response.text
    return {"X-CSRF-Token": str(response.json()["csrf_token"])}


def test_événement_créé_apparaît_sur_le_site(client: TestClient, admin_env: None) -> None:
    response = client.post("/api/admin/events", json=FORUM, headers=_csrf(client))
    assert response.status_code == 201, response.text
    assert response.json()["start_date"] == "2027-09-04"

    public = client.get("/api/events").json()
    assert [e["title"] for e in public] == ["Forum des associations"]
    assert public[0]["start_date"].startswith("2027-09-04")


def test_événement_brouillon_reste_caché(client: TestClient, admin_env: None) -> None:
    headers = _csrf(client)
    client.post("/api/admin/events", json={**FORUM, "visibility": "draft"}, headers=headers)
    assert client.get("/api/events").json() == []
    assert len(client.get("/api/admin/events").json()) == 1


def test_modifier_puis_supprimer_un_événement(client: TestClient, admin_env: None, db: Session) -> None:
    headers = _csrf(client)
    event_id = client.post("/api/admin/events", json=FORUM, headers=headers).json()["id"]

    patched = client.patch(
        f"/api/admin/events/{event_id}",
        json={"title": "Forum 2027", "end_date": "2027-09-05", "location": ""},
        headers=headers,
    )
    assert patched.status_code == 200, patched.text
    assert patched.json()["title"] == "Forum 2027"
    assert patched.json()["end_date"] == "2027-09-05"
    assert patched.json()["location"] is None

    assert client.delete(f"/api/admin/events/{event_id}", headers=headers).status_code == 204
    assert db.query(Event).count() == 0


def test_date_de_fin_avant_le_début_est_refusée(client: TestClient, admin_env: None) -> None:
    headers = _csrf(client)
    assert client.post("/api/admin/events", json={**FORUM, "end_date": "2027-09-01"}, headers=headers).status_code == 422
    event_id = client.post("/api/admin/events", json=FORUM, headers=headers).json()["id"]
    response = client.patch(f"/api/admin/events/{event_id}", json={"end_date": "2027-09-01"}, headers=headers)
    assert response.status_code == 422


def test_événements_admin_exigent_session_et_csrf(client: TestClient, admin_env: None) -> None:
    assert client.get("/api/admin/events").status_code == 401
    assert client.post("/api/admin/events", json=FORUM).status_code == 401
    _csrf(client)
    assert client.post("/api/admin/events", json=FORUM).status_code == 403
