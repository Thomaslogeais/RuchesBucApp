import io
from pathlib import Path

import pytest
from fastapi.testclient import TestClient
from PIL import Image
from sqlalchemy.orm import Session

from app.core.config import get_settings
from app.core.security import hash_password
from app.models.content import GalleryAlbum, GalleryImage, SiteImage
from app.models.enums import GalleryCategory, PhotoStatus, Visibility

ADMIN_PASSWORD = "admin-mot-de-passe-test-tres-long-456"


@pytest.fixture()
def media_env(monkeypatch: pytest.MonkeyPatch, tmp_path: Path) -> Path:
    settings = get_settings()
    monkeypatch.setattr(settings, "admin_password_hash", hash_password(ADMIN_PASSWORD), raising=False)
    monkeypatch.setattr(settings, "member_cookie_secure", False, raising=False)
    monkeypatch.setattr(settings, "public_media_dir", str(tmp_path / "public"), raising=False)
    monkeypatch.setattr(settings, "private_files_dir", str(tmp_path / "private"), raising=False)
    return tmp_path


def _csrf(client: TestClient) -> str:
    response = client.post("/api/admin/login", json={"password": ADMIN_PASSWORD})
    assert response.status_code == 200, response.text
    return str(response.json()["csrf_token"])


def _jpeg(width: int = 800, height: int = 600) -> bytes:
    buffer = io.BytesIO()
    Image.new("RGB", (width, height), color=(197, 139, 43)).save(buffer, format="JPEG")
    return buffer.getvalue()


def _album(db: Session, visibility: Visibility = Visibility.PUBLIC) -> GalleryAlbum:
    album = GalleryAlbum(title="Rucher", description="", category=GalleryCategory.RUCHER, visibility=visibility)
    db.add(album)
    db.commit()
    return album


def _media_file(root: Path, public_path: str) -> Path:
    return root / "public" / public_path.removeprefix("/media/")


# ─── Photos de galerie ──────────────────────────────────────────────────────


def test_photo_ajoutée_reste_en_attente_et_n_est_pas_publique(
    client: TestClient, media_env: Path, db: Session
) -> None:
    album = _album(db)
    response = client.post(
        f"/api/admin/albums/{album.id}/photos",
        data={"alt": "Cadre de couvain"},
        files={"file": ("IMG_0001.jpg", io.BytesIO(_jpeg()), "image/jpeg")},
        headers={"X-CSRF-Token": _csrf(client)},
    )
    assert response.status_code == 201, response.text
    assert response.json()["status"] == "pending"

    photo = db.query(GalleryImage).one()
    assert photo.src_path is not None and photo.src_path.startswith("/media/gallery/")
    assert "IMG_0001" not in photo.src_path  # le nom d'origine n'est jamais conservé
    assert _media_file(media_env, photo.src_path).is_file()
    assert client.get(f"/api/albums/{album.id}").json()["images"] == []


def test_photo_publiée_est_servie_par_l_api(media_env: Path, client: TestClient, db: Session) -> None:
    # media_env en premier : le dossier des médias doit être configuré avant la création de l'app
    album = _album(db)
    csrf = _csrf(client)
    photo_id = client.post(
        f"/api/admin/albums/{album.id}/photos",
        data={"alt": "Récolte"},
        files={"file": ("a.jpg", io.BytesIO(_jpeg()), "image/jpeg")},
        headers={"X-CSRF-Token": csrf},
    ).json()["id"]
    client.patch(f"/api/admin/photos/{photo_id}", json={"status": "authorized"}, headers={"X-CSRF-Token": csrf})

    images = client.get(f"/api/albums/{album.id}").json()["images"]
    assert len(images) == 1
    media = client.get(images[0]["src_path"])
    assert media.status_code == 200
    assert media.headers["content-type"] == "image/jpeg"


def test_ajout_photo_sans_csrf_est_refusé(client: TestClient, media_env: Path, db: Session) -> None:
    album = _album(db)
    _csrf(client)
    response = client.post(
        f"/api/admin/albums/{album.id}/photos",
        data={"alt": "Sans jeton"},
        files={"file": ("a.jpg", io.BytesIO(_jpeg()), "image/jpeg")},
    )
    assert response.status_code == 403
    assert db.query(GalleryImage).count() == 0


def test_fichier_non_image_est_refusé(client: TestClient, media_env: Path, db: Session) -> None:
    album = _album(db)
    response = client.post(
        f"/api/admin/albums/{album.id}/photos",
        data={"alt": "Piège"},
        files={"file": ("photo.jpg", io.BytesIO(b"<html>pas une image</html>"), "image/jpeg")},
        headers={"X-CSRF-Token": _csrf(client)},
    )
    assert response.status_code == 415


def test_remplacer_une_photo_supprime_l_ancienne_et_la_remet_en_attente(
    client: TestClient, media_env: Path, db: Session
) -> None:
    album = _album(db)
    csrf = _csrf(client)
    photo_id = client.post(
        f"/api/admin/albums/{album.id}/photos",
        data={"alt": "Avant"},
        files={"file": ("a.jpg", io.BytesIO(_jpeg()), "image/jpeg")},
        headers={"X-CSRF-Token": csrf},
    ).json()["id"]
    client.patch(f"/api/admin/photos/{photo_id}", json={"status": "authorized"}, headers={"X-CSRF-Token": csrf})
    old = db.get(GalleryImage, photo_id)
    assert old is not None
    old_src, old_thumb = old.src_path, old.thumbnail_path
    assert old_src and old_thumb

    response = client.put(
        f"/api/admin/photos/{photo_id}/file",
        files={"file": ("b.png", io.BytesIO(_png()), "image/png")},
        headers={"X-CSRF-Token": csrf},
    )
    assert response.status_code == 200, response.text
    db.expire_all()
    photo = db.get(GalleryImage, photo_id)
    assert photo is not None
    assert photo.status == PhotoStatus.PENDING
    assert photo.src_path != old_src
    assert not _media_file(media_env, old_src).exists()
    assert not _media_file(media_env, old_thumb).exists()
    assert photo.src_path and _media_file(media_env, photo.src_path).is_file()


def test_modifier_un_album(client: TestClient, media_env: Path, db: Session) -> None:
    album = _album(db, visibility=Visibility.DRAFT)
    response = client.patch(
        f"/api/admin/albums/{album.id}",
        json={"title": "Rucher du Haras", "visibility": "public"},
        headers={"X-CSRF-Token": _csrf(client)},
    )
    assert response.status_code == 200
    db.expire_all()
    updated = db.get(GalleryAlbum, album.id)
    assert updated is not None
    assert updated.title == "Rucher du Haras"
    assert updated.visibility == Visibility.PUBLIC


def _png() -> bytes:
    buffer = io.BytesIO()
    Image.new("RGBA", (400, 300), color=(41, 70, 56, 255)).save(buffer, format="PNG")
    return buffer.getvalue()


# ─── Images des pages du site ───────────────────────────────────────────────


def test_image_de_page_remplacée_mais_jamais_supprimée(client: TestClient, media_env: Path, db: Session) -> None:
    csrf = _csrf(client)
    assert client.get("/api/site-images").json() == []

    first = client.put(
        "/api/admin/site-images/home-hero",
        data={"alt": "Ruches au rucher du Haras"},
        files={"file": ("hero.jpg", io.BytesIO(_jpeg(2400, 1600)), "image/jpeg")},
        headers={"X-CSRF-Token": csrf},
    )
    assert first.status_code == 200, first.text
    first_path = first.json()["src_path"]
    assert first_path.startswith("/media/site/")
    assert first.json()["width"] == 1920  # réduite à la largeur maximale publiée

    public = client.get("/api/site-images").json()
    assert public == [first.json()]

    second = client.put(
        "/api/admin/site-images/home-hero",
        data={"alt": "Nouvelle bannière"},
        files={"file": ("hero2.jpg", io.BytesIO(_jpeg()), "image/jpeg")},
        headers={"X-CSRF-Token": csrf},
    )
    assert second.status_code == 200
    assert not _media_file(media_env, first_path).exists()
    # Seule l'image de page est conservée : pas de miniature orpheline
    assert len(list((media_env / "public" / "site").iterdir())) == 1

    # Une image de page ne peut pas être supprimée, seulement remplacée
    refused = client.delete("/api/admin/site-images/home-hero", headers={"X-CSRF-Token": csrf})
    assert refused.status_code == 405
    assert db.query(SiteImage).count() == 1
    assert client.get("/api/site-images").json()[0]["alt"] == "Nouvelle bannière"


def test_emplacement_inconnu_est_refusé(client: TestClient, media_env: Path) -> None:
    response = client.put(
        "/api/admin/site-images/../../etc",
        data={"alt": "Piège"},
        files={"file": ("a.jpg", io.BytesIO(_jpeg()), "image/jpeg")},
        headers={"X-CSRF-Token": _csrf(client)},
    )
    assert response.status_code in (404, 422)

    response = client.put(
        "/api/admin/site-images/inconnu",
        data={"alt": "Piège"},
        files={"file": ("a.jpg", io.BytesIO(_jpeg()), "image/jpeg")},
        headers={"X-CSRF-Token": _csrf(client)},
    )
    assert response.status_code == 422


def test_image_de_page_sans_session_admin_est_refusée(client: TestClient, media_env: Path) -> None:
    response = client.put(
        "/api/admin/site-images/home-hero",
        data={"alt": "Sans session"},
        files={"file": ("a.jpg", io.BytesIO(_jpeg()), "image/jpeg")},
    )
    assert response.status_code == 401


def test_cors_autorise_les_modifications_depuis_le_site(client: TestClient) -> None:
    response = client.options(
        "/api/admin/photos/1",
        headers={
            "Origin": "http://localhost:5173",
            "Access-Control-Request-Method": "PATCH",
            "Access-Control-Request-Headers": "content-type,x-csrf-token",
        },
    )
    assert response.status_code == 200
    assert "PATCH" in response.headers["access-control-allow-methods"]
    assert "DELETE" in response.headers["access-control-allow-methods"]
