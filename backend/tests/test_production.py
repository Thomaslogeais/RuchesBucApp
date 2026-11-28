import io
from pathlib import Path
from typing import Any

import pytest
from fastapi.testclient import TestClient
from pydantic import ValidationError
from starlette.requests import Request

from app.core.client_ip import get_client_ip
from app.core.config import Settings, get_settings
from app.main import create_app
from app.services.storage import R2Storage, StorageKeyError, private_key, public_key

SECRET = "s" * 40


# ─── Stockage R2 (client S3 simulé) ─────────────────────────────────────────


class _NoSuchKey(Exception):
    pass


class FakeS3:
    """Imite les appels boto3 utilisés par R2Storage."""

    class exceptions:  # noqa: N801 — même nom que boto3
        NoSuchKey = _NoSuchKey

    def __init__(self) -> None:
        self.objects: dict[str, tuple[bytes, str]] = {}

    def put_object(self, Bucket: str, Key: str, Body: bytes, ContentType: str) -> None:  # noqa: N803
        self.objects[Key] = (Body, ContentType)

    def get_object(self, Bucket: str, Key: str) -> dict[str, Any]:  # noqa: N803
        if Key not in self.objects:
            raise _NoSuchKey()
        return {"Body": io.BytesIO(self.objects[Key][0])}

    def delete_object(self, Bucket: str, Key: str) -> None:  # noqa: N803
        self.objects.pop(Key, None)


def test_r2_enregistre_lit_et_supprime() -> None:
    client = FakeS3()
    storage = R2Storage(client, "ruches")
    key = public_key("gallery", "a" * 32 + ".jpg")
    storage.save(key, b"jpeg", "image/jpeg")
    assert client.objects[key] == (b"jpeg", "image/jpeg")
    assert storage.read(key) == b"jpeg"
    storage.delete(key)
    assert storage.read(key) is None
    storage.delete(key)  # supprimer deux fois ne provoque pas d'erreur


@pytest.mark.parametrize("bad", ["../secret", "a/b.pdf", "..", "", "/etc/passwd"])
def test_clés_de_fichier_dangereuses_refusées(bad: str) -> None:
    with pytest.raises(StorageKeyError):
        private_key(bad)
    with pytest.raises(StorageKeyError):
        public_key("gallery", bad)
    with pytest.raises(StorageKeyError):
        public_key("private", "ok.jpg")


# ─── Médias publics ─────────────────────────────────────────────────────────


def test_média_au_nom_invalide_est_refusé(client: TestClient) -> None:
    assert client.get("/media/gallery/..%2F..%2Fsecret.jpg").status_code == 404
    assert client.get("/media/private/" + "a" * 32 + ".jpg").status_code == 404
    assert client.get("/media/gallery/" + "a" * 32 + ".jpg").status_code == 404  # absent


# ─── Relais Cloudflare : secret partagé et IP du visiteur ───────────────────


@pytest.fixture()
def proxied_client(monkeypatch: pytest.MonkeyPatch) -> TestClient:
    monkeypatch.setattr(get_settings(), "proxy_shared_secret", SECRET, raising=False)
    return TestClient(create_app())


def test_sans_secret_l_api_est_refusée(proxied_client: TestClient) -> None:
    assert proxied_client.get("/api/events").status_code == 403
    assert proxied_client.get("/api/events", headers={"X-Proxy-Secret": "faux"}).status_code == 403
    assert proxied_client.get("/api/events", headers={"X-Proxy-Secret": SECRET}).status_code == 200


def test_health_reste_accessible_pour_render(proxied_client: TestClient) -> None:
    assert proxied_client.get("/api/health").status_code == 200


def _request(headers: dict[str, str]) -> Request:
    scope = {
        "type": "http",
        "headers": [(k.lower().encode(), v.encode()) for k, v in headers.items()],
        "client": ("10.0.0.1", 1234),
    }
    return Request(scope)


def test_ip_transmise_crue_seulement_avec_le_secret(monkeypatch: pytest.MonkeyPatch) -> None:
    monkeypatch.setattr(get_settings(), "proxy_shared_secret", SECRET, raising=False)
    assert get_client_ip(_request({"X-Client-IP": "203.0.113.9", "X-Proxy-Secret": SECRET})) == "203.0.113.9"
    # Sans le secret, l'en-tête pourrait être falsifié : il est ignoré
    assert get_client_ip(_request({"X-Client-IP": "203.0.113.9"})) == "10.0.0.1"


# ─── Garde-fous de configuration en production ──────────────────────────────


def _prod(**overrides: object) -> Settings:
    values: dict[str, object] = {
        "app_env": "production",
        "member_cookie_secure": True,
        "admin_password_hash": "x",
        "member_password_hash": "x",
        "cors_origins": "https://ruches.pages.dev",
        "database_url": "postgresql://u:p@ep-test.neon.tech/ruches?sslmode=require",
        "storage_backend": "r2",
        "r2_account_id": "a",
        "r2_access_key_id": "b",
        "r2_secret_access_key": "c",
        "r2_bucket": "d",
        "proxy_shared_secret": SECRET,
    }
    values.update(overrides)
    return Settings(_env_file=None, **values)  # type: ignore[call-arg]


def test_configuration_de_production_complète_acceptée() -> None:
    settings = _prod()
    assert settings.database_url.startswith("postgresql+psycopg://")  # URL Neon normalisée


@pytest.mark.parametrize(
    "override",
    [
        {"storage_backend": "local"},
        {"r2_bucket": None},
        {"proxy_shared_secret": None},
        {"proxy_shared_secret": "trop-court"},
    ],
)
def test_production_refuse_une_configuration_incomplète(override: dict[str, object]) -> None:
    with pytest.raises(ValidationError):
        _prod(**override)


def test_document_privé_servi_depuis_le_stockage(tmp_path: Path, monkeypatch: pytest.MonkeyPatch) -> None:
    from app.api.routes.member_content import read_private_document
    from app.core.errors import ApiError

    monkeypatch.setattr(get_settings(), "private_files_dir", str(tmp_path), raising=False)
    (tmp_path / "doc.pdf").write_bytes(b"%PDF-1.4")
    assert read_private_document(get_settings(), "doc.pdf") == b"%PDF-1.4"
    with pytest.raises(ApiError):
        read_private_document(get_settings(), "../doc.pdf")
