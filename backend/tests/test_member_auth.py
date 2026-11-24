from datetime import datetime, timedelta, timezone

import pytest
from fastapi.testclient import TestClient
from sqlalchemy.orm import Session

from app.core.config import get_settings
from app.core.limiter import limiter
from app.core.security import hash_password
from app.models.session import MemberSession
from app.services.member_auth_service import rotate_password_version

PASSWORD = "mot-de-passe-de-test-tres-long-123"
COOKIE = "rdb_member_session"


@pytest.fixture()
def member_password(monkeypatch: pytest.MonkeyPatch) -> str:
    """Configure un hash Argon2id de test : aucun mot de passe en clair dans la configuration."""
    monkeypatch.setattr(get_settings(), "member_password_hash", hash_password(PASSWORD), raising=False)
    monkeypatch.setattr(get_settings(), "member_cookie_secure", False, raising=False)
    limiter.reset()
    return PASSWORD


def test_connexion_correcte_crée_une_session_et_un_cookie_httponly(client: TestClient, member_password: str) -> None:
    response = client.post("/api/auth/member/login", json={"password": member_password})
    assert response.status_code == 200
    body = response.json()
    assert body["authenticated"] is True
    assert body["csrf_token"]
    set_cookie = response.headers["set-cookie"].lower()
    assert "httponly" in set_cookie
    assert "samesite=strict" in set_cookie


def test_mot_de_passe_incorrect_renvoie_une_erreur_générique(client: TestClient, member_password: str) -> None:
    response = client.post("/api/auth/member/login", json={"password": "mauvais-mot-de-passe"})
    assert response.status_code == 401
    body = response.json()
    assert body["error"]["code"] == "login_failed"
    assert "hash" not in str(body).lower()


def test_absence_de_hash_configuré_refuse_toute_connexion(client: TestClient, monkeypatch: pytest.MonkeyPatch) -> None:
    monkeypatch.setattr(get_settings(), "member_password_hash", None, raising=False)
    limiter.reset()
    response = client.post("/api/auth/member/login", json={"password": "importe-quoi"})
    assert response.status_code == 401


def test_session_inconnue_n_est_pas_authentifiée(client: TestClient) -> None:
    client.cookies.set(COOKIE, "jeton-invente-ascii")
    body = client.get("/api/auth/member/session").json()
    assert body == {"authenticated": False, "csrf_token": None, "expires_at": None}


def test_déconnexion_révoque_la_session(client: TestClient, member_password: str) -> None:
    client.post("/api/auth/member/login", json={"password": member_password})
    token = client.cookies.get(COOKIE)
    assert token is not None

    client.post("/api/auth/member/logout")
    assert client.get("/api/auth/member/session").json()["authenticated"] is False

    # Rejouer l'ancien jeton après déconnexion doit échouer
    client.cookies.set(COOKIE, token)
    assert client.get("/api/auth/member/session").json()["authenticated"] is False


def test_session_expirée_est_refusée(client: TestClient, member_password: str, db: Session) -> None:
    client.post("/api/auth/member/login", json={"password": member_password})
    session = db.query(MemberSession).one()
    session.expires_at = datetime.now(timezone.utc) - timedelta(minutes=1)
    db.commit()

    assert client.get("/api/auth/member/session").json()["authenticated"] is False


def test_inactivité_prolongée_invalide_la_session(client: TestClient, member_password: str, db: Session) -> None:
    client.post("/api/auth/member/login", json={"password": member_password})
    session = db.query(MemberSession).one()
    session.last_seen_at = datetime.now(timezone.utc) - timedelta(hours=5)
    db.commit()

    assert client.get("/api/auth/member/session").json()["authenticated"] is False


def test_rotation_du_mot_de_passe_invalide_les_sessions(client: TestClient, member_password: str, db: Session) -> None:
    client.post("/api/auth/member/login", json={"password": member_password})
    assert client.get("/api/auth/member/session").json()["authenticated"] is True

    rotate_password_version(db)

    assert client.get("/api/auth/member/session").json()["authenticated"] is False
