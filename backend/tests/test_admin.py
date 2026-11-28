import io
from pathlib import Path

import pytest
from fastapi.testclient import TestClient
from PIL import Image
from sqlalchemy.orm import Session

from app.core.config import get_settings
from app.core.security import hash_password
from app.models.content import GalleryAlbum, GalleryImage, Resource
from app.models.enums import GalleryCategory, PhotoStatus, Visibility

ADMIN_PASSWORD = "admin-mot-de-passe-test-tres-long-456"
MEMBER_PASSWORD = "membre-mot-de-passe-test-tres-long-789"


@pytest.fixture()
def admin_env(monkeypatch: pytest.MonkeyPatch, tmp_path: Path) -> Path:
    settings = get_settings()
    monkeypatch.setattr(settings, "admin_password_hash", hash_password(ADMIN_PASSWORD), raising=False)
    monkeypatch.setattr(settings, "member_password_hash", hash_password(MEMBER_PASSWORD), raising=False)
    monkeypatch.setattr(settings, "member_cookie_secure", False, raising=False)
    monkeypatch.setattr(settings, "public_media_dir", str(tmp_path / "public"), raising=False)
    monkeypatch.setattr(settings, "private_files_dir", str(tmp_path / "private"), raising=False)
    return tmp_path


def _admin_login(client: TestClient) -> str:
    response = client.post("/api/admin/login", json={"password": ADMIN_PASSWORD})
    assert response.status_code == 200, response.text
    return str(response.json()["csrf_token"])


def _jpeg_bytes(width: int = 800, height: int = 600) -> bytes:
    buffer = io.BytesIO()
    Image.new("RGB", (width, height), color=(197, 139, 43)).save(buffer, format="JPEG")
    return buffer.getvalue()


def test_admin_sans_session_est_refusé(client: TestClient, admin_env: Path) -> None:
    assert client.post("/api/admin/albums", json={"title": "x", "category": "rucher"}).status_code == 401


def test_session_adhérent_n_ouvre_pas_l_administration(client: TestClient, admin_env: Path) -> None:
    client.post("/api/auth/member/login", json={"password": MEMBER_PASSWORD})
    assert client.get("/api/admin/session").status_code == 401


def test_session_admin_n_ouvre_pas_l_espace_adhérent(client: TestClient, admin_env: Path) -> None:
    _admin_login(client)
    assert client.get("/api/auth/member/session").json()["authenticated"] is False


def test_écriture_admin_sans_csrf_est_refusée(client: TestClient, admin_env: Path) -> None:
    _admin_login(client)
    response = client.post("/api/admin/albums", json={"title": "Album", "category": "rucher"})
    assert response.status_code == 403
    assert response.json()["error"]["code"] == "csrf_invalid"


def test_écriture_admin_avec_csrf_crée_l_album(client: TestClient, admin_env: Path, db: Session) -> None:
    csrf = _admin_login(client)
    response = client.post(
        "/api/admin/albums",
        json={"title": "Album test", "category": "rucher", "visibility": "public"},
        headers={"X-CSRF-Token": csrf},
    )
    assert response.status_code == 201
    assert db.query(GalleryAlbum).one().title == "Album test"


def test_mauvais_mot_de_passe_admin_est_refusé_sans_détail(client: TestClient, admin_env: Path) -> None:
    response = client.post("/api/admin/login", json={"password": "faux"})
    assert response.status_code == 401
    assert "hash" not in response.text.lower()


def test_déconnexion_admin_invalide_la_session(client: TestClient, admin_env: Path) -> None:
    _admin_login(client)
    client.post("/api/admin/logout")
    assert client.get("/api/admin/session").status_code == 401
