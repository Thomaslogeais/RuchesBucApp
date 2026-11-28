import io
from pathlib import Path

import pytest
from fastapi.testclient import TestClient
from sqlalchemy.orm import Session

from app.core.config import get_settings
from app.core.security import hash_password
from app.models.content import Resource

ADMIN_PASSWORD = "admin-mot-de-passe-test-tres-long-456"


@pytest.fixture()
def media_env(monkeypatch: pytest.MonkeyPatch, tmp_path: Path) -> Path:
    settings = get_settings()
    monkeypatch.setattr(settings, "admin_password_hash", hash_password(ADMIN_PASSWORD), raising=False)
    monkeypatch.setattr(settings, "member_cookie_secure", False, raising=False)
    monkeypatch.setattr(settings, "public_media_dir", str(tmp_path / "public"), raising=False)
    monkeypatch.setattr(settings, "private_files_dir", str(tmp_path / "private"), raising=False)
    return tmp_path


def _admin_csrf(client: TestClient) -> str:
    response = client.post("/api/admin/login", json={"password": ADMIN_PASSWORD})
    assert response.status_code == 200, response.text
    return str(response.json()["csrf_token"])


def test_pdf_prive_est_stocke_hors_du_dossier_public(client: TestClient, media_env: Path, db: Session) -> None:
    csrf = _admin_csrf(client)
    response = client.post(
        "/api/admin/resources",
        data={"title": "Compte rendu", "category": "documentation", "type": "pdf", "visibility": "members"},
        files={"file": ("cr-ag.pdf", io.BytesIO(b"%PDF-1.4 contenu"), "application/pdf")},
        headers={"X-CSRF-Token": csrf},
    )
    assert response.status_code == 201
    resource = db.query(Resource).one()
    assert resource.is_available is True
    assert (media_env / "private" / resource.file_path).exists()
    assert not any((media_env / "public").rglob("*.pdf"))


def test_fichier_qui_n_est_pas_un_pdf_est_refuse(client: TestClient, media_env: Path) -> None:
    csrf = _admin_csrf(client)
    response = client.post(
        "/api/admin/resources",
        data={"title": "Piege", "category": "documentation", "type": "pdf"},
        files={"file": ("script.pdf", io.BytesIO(b"<script>alert(1)</script>"), "application/pdf")},
        headers={"X-CSRF-Token": csrf},
    )
    assert response.status_code == 415


def test_fichier_trop_volumineux_est_refuse(client: TestClient, media_env: Path, monkeypatch: pytest.MonkeyPatch) -> None:
    monkeypatch.setattr(get_settings(), "upload_max_bytes", 2048, raising=False)
    csrf = _admin_csrf(client)
    response = client.post(
        "/api/admin/resources",
        data={"title": "Gros", "category": "documentation", "type": "pdf"},
        files={"file": ("gros.pdf", io.BytesIO(b"%PDF-" + b"0" * 5000), "application/pdf")},
        headers={"X-CSRF-Token": csrf},
    )
    assert response.status_code == 413
