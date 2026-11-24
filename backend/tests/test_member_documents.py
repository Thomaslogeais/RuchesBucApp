from pathlib import Path

import pytest
from fastapi.testclient import TestClient
from sqlalchemy.orm import Session

from app.core.config import get_settings
from app.core.limiter import limiter
from app.core.security import hash_password
from app.models.content import Resource
from app.models.enums import ResourceCategory, ResourceType, Visibility

PASSWORD = "mot-de-passe-de-test-tres-long-123"


@pytest.fixture()
def member_env(monkeypatch: pytest.MonkeyPatch, tmp_path: Path) -> Path:
    """Hash de test, cookie non Secure (HTTP local) et dossier de fichiers privés isolé."""
    monkeypatch.setattr(get_settings(), "member_password_hash", hash_password(PASSWORD), raising=False)
    monkeypatch.setattr(get_settings(), "member_cookie_secure", False, raising=False)
    monkeypatch.setattr(get_settings(), "private_files_dir", str(tmp_path), raising=False)
    limiter.reset()
    (tmp_path / "compte-rendu.pdf").write_bytes(b"%PDF-1.4 contenu prive")
    return tmp_path


def _login(client: TestClient) -> None:
    response = client.post("/api/auth/member/login", json={"password": PASSWORD})
    assert response.status_code == 200


def _add_member_resource(db: Session, file_name: str, *, visibility: Visibility = Visibility.MEMBERS, available: bool = True) -> int:
    resource = Resource(
        title="Compte rendu",
        category=ResourceCategory.DOCUMENTATION,
        type=ResourceType.PDF,
        # En base, le chemin est un simple nom de fichier (le dossier privé est configuré à part)
        file_path=file_name,
        is_available=available,
        visibility=visibility,
    )
    db.add(resource)
    db.commit()
    return resource.id


def test_téléchargement_sans_session_est_refusé(client: TestClient, db: Session, member_env: Path) -> None:
    resource_id = _add_member_resource(db, "compte-rendu.pdf")
    response = client.get(f"/api/private/member/documents/{resource_id}")
    assert response.status_code == 401
    assert b"contenu prive" not in response.content


def test_téléchargement_avec_session_renvoie_le_fichier_sans_cache_public(client: TestClient, db: Session, member_env: Path) -> None:
    resource_id = _add_member_resource(db, "compte-rendu.pdf")
    _login(client)
    response = client.get(f"/api/private/member/documents/{resource_id}")

    assert response.status_code == 200
    assert b"contenu prive" in response.content
    cache = response.headers["cache-control"]
    assert "private" in cache
    assert "no-store" in cache
    assert response.headers["x-content-type-options"] == "nosniff"


def test_document_inexistant_renvoie_404(client: TestClient, member_env: Path) -> None:
    _login(client)
    assert client.get("/api/private/member/documents/999999").status_code == 404


def test_document_non_disponible_renvoie_404(client: TestClient, db: Session, member_env: Path) -> None:
    resource_id = _add_member_resource(db, "compte-rendu.pdf", available=False)
    _login(client)
    assert client.get(f"/api/private/member/documents/{resource_id}").status_code == 404


def test_document_non_membre_renvoie_404(client: TestClient, db: Session, member_env: Path) -> None:
    resource_id = _add_member_resource(db, "compte-rendu.pdf", visibility=Visibility.DRAFT)
    _login(client)
    assert client.get(f"/api/private/member/documents/{resource_id}").status_code == 404


@pytest.mark.parametrize("malicious_path", ["../../etc/passwd", "..\\..\\secret.txt", "sous/dossier.pdf", "../compte-rendu.pdf"])
def test_path_traversal_en_base_est_refusé(client: TestClient, db: Session, member_env: Path, malicious_path: str) -> None:
    """Même si un chemin dangereux est présent en base, le serveur ne sert que le nom de fichier validé."""
    resource = Resource(
        title="Piège",
        category=ResourceCategory.DOCUMENTATION,
        type=ResourceType.PDF,
        file_path=malicious_path,
        is_available=True,
        visibility=Visibility.MEMBERS,
    )
    db.add(resource)
    db.commit()
    _login(client)
    response = client.get(f"/api/private/member/documents/{resource.id}")
    assert response.status_code == 404
    assert b"root" not in response.content


def test_contenus_publics_n_exposent_aucun_contenu_réservé(client: TestClient, db: Session) -> None:
    db.add(
        Resource(
            title="Compte rendu AG (réservé)",
            category=ResourceCategory.DOCUMENTATION,
            type=ResourceType.PDF,
            file_path="/private/cr-ag.pdf",
            is_available=True,
            visibility=Visibility.MEMBERS,
        )
    )
    db.commit()

    for path in ("/api/resources", "/api/events", "/api/articles", "/api/albums"):
        assert "Compte rendu AG" not in client.get(path).text, path


def test_liste_membre_contient_les_contenus_réservés_mais_pas_les_brouillons(
    client: TestClient, db: Session, member_env: Path
) -> None:
    db.add(
        Resource(title="Support réservé", category=ResourceCategory.DOCUMENTATION, type=ResourceType.PDF, is_available=False, visibility=Visibility.MEMBERS)
    )
    db.add(
        Resource(title="Brouillon interne", category=ResourceCategory.DOCUMENTATION, type=ResourceType.PDF, is_available=False, visibility=Visibility.DRAFT)
    )
    db.commit()
    _login(client)

    titles = [item["title"] for item in client.get("/api/private/member/resources").json()]
    assert "Support réservé" in titles
    assert "Brouillon interne" not in titles
