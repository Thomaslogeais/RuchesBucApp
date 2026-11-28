"""
Stockage des fichiers envoyés par l'administration (photos publiées, PDF privés).

- « local » (développement, tests) : dossiers PUBLIC_MEDIA_DIR et PRIVATE_FILES_DIR ;
- « r2 » (production) : un bucket Cloudflare R2 PRIVÉ, via l'API compatible S3.
  Le serveur Render gratuit n'a pas de disque persistant : sans R2, les fichiers
  seraient perdus à chaque redémarrage.

Clés de fichier (identiques pour les deux stockages) :
  public/gallery/<nom>   public/site/<nom>   private/<nom>
Les noms sont toujours générés par le serveur (aléatoires) : jamais fournis par un visiteur.
"""

import re
from functools import lru_cache
from pathlib import Path
from typing import Protocol

from app.core.config import Settings

PUBLIC_FOLDERS = ("gallery", "site")
# Nom simple : pas de séparateur, pas de "..", pas de chemin absolu
SAFE_NAME = re.compile(r"^[A-Za-z0-9][A-Za-z0-9._ -]{0,120}$")


class StorageKeyError(ValueError):
    """Clé de fichier refusée (format inattendu)."""


def public_key(folder: str, name: str) -> str:
    if folder not in PUBLIC_FOLDERS:
        raise StorageKeyError(f"Dossier public inconnu : {folder}")
    return _checked(f"public/{folder}/{name}")


def private_key(name: str) -> str:
    return _checked(f"private/{name}")


def _checked(key: str) -> str:
    parts = key.split("/")
    name = parts[-1]
    valid_prefix = (len(parts) == 3 and parts[0] == "public" and parts[1] in PUBLIC_FOLDERS) or (
        len(parts) == 2 and parts[0] == "private"
    )
    if not valid_prefix or not SAFE_NAME.fullmatch(name) or ".." in name:
        raise StorageKeyError(f"Clé de fichier refusée : {key!r}")
    return key


class FileStorage(Protocol):
    def save(self, key: str, data: bytes, content_type: str) -> None: ...

    def read(self, key: str) -> bytes | None:
        """Contenu du fichier, ou None s'il n'existe pas."""
        ...

    def delete(self, key: str) -> None:
        """Supprime le fichier s'il existe (sans erreur sinon)."""
        ...


class LocalStorage:
    """Dossiers locaux. Le chemin résolu est toujours vérifié comme descendant du dossier racine."""

    def __init__(self, settings: Settings) -> None:
        self._public_root = Path(settings.public_media_dir).resolve()
        self._private_root = Path(settings.private_files_dir).resolve()

    def _path(self, key: str) -> Path:
        _checked(key)
        parts = key.split("/")
        root = self._public_root / parts[1] if parts[0] == "public" else self._private_root
        target = (root / parts[-1]).resolve()
        if root.resolve() not in target.parents:
            raise StorageKeyError(f"Clé de fichier refusée : {key!r}")
        return target

    def save(self, key: str, data: bytes, content_type: str) -> None:
        path = self._path(key)
        path.parent.mkdir(parents=True, exist_ok=True)
        path.write_bytes(data)

    def read(self, key: str) -> bytes | None:
        path = self._path(key)
        return path.read_bytes() if path.is_file() else None

    def delete(self, key: str) -> None:
        path = self._path(key)
        if path.is_file():
            path.unlink()


class R2Storage:
    """Bucket Cloudflare R2 privé (API S3). Aucun fichier n'est public : l'API les sert elle-même."""

    def __init__(self, client: object, bucket: str) -> None:
        self._client = client
        self._bucket = bucket

    def save(self, key: str, data: bytes, content_type: str) -> None:
        self._client.put_object(  # type: ignore[attr-defined]
            Bucket=self._bucket, Key=_checked(key), Body=data, ContentType=content_type
        )

    def read(self, key: str) -> bytes | None:
        try:
            result = self._client.get_object(Bucket=self._bucket, Key=_checked(key))  # type: ignore[attr-defined]
        except self._client.exceptions.NoSuchKey:  # type: ignore[attr-defined]
            return None
        return bytes(result["Body"].read())

    def delete(self, key: str) -> None:
        # Idempotent côté S3/R2 : supprimer une clé absente ne provoque pas d'erreur
        self._client.delete_object(Bucket=self._bucket, Key=_checked(key))  # type: ignore[attr-defined]


@lru_cache
def _r2_storage(account_id: str, access_key_id: str, secret_access_key: str, bucket: str) -> R2Storage:
    import boto3  # importé seulement en production (R2)
    from botocore.config import Config

    client = boto3.client(
        "s3",
        endpoint_url=f"https://{account_id}.r2.cloudflarestorage.com",
        aws_access_key_id=access_key_id,
        aws_secret_access_key=secret_access_key,
        region_name="auto",
        config=Config(signature_version="s3v4", retries={"max_attempts": 3, "mode": "standard"}),
    )
    return R2Storage(client, bucket)


def get_storage(settings: Settings) -> FileStorage:
    if settings.storage_backend == "r2":
        assert settings.r2_account_id and settings.r2_access_key_id and settings.r2_secret_access_key and settings.r2_bucket
        return _r2_storage(
            settings.r2_account_id, settings.r2_access_key_id, settings.r2_secret_access_key, settings.r2_bucket
        )
    return LocalStorage(settings)
