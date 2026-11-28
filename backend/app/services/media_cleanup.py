from app.core.config import Settings
from app.services.storage import StorageKeyError, get_storage, private_key, public_key


def delete_public_media(settings: Settings, public_path: str | None) -> None:
    """Supprime une image publique à partir de son chemin /media/<gallery|site>/<nom>."""
    if not public_path:
        return
    parts = public_path.split("/")
    # Forme attendue : ["", "media", "<dossier>", "<nom>"]
    if len(parts) != 4 or parts[0] != "" or parts[1] != "media":
        return
    try:
        key = public_key(parts[2], parts[3])
    except StorageKeyError:
        return
    get_storage(settings).delete(key)


def delete_private_file(settings: Settings, stored_name: str | None) -> None:
    """Supprime un document privé stocké sous son nom aléatoire."""
    if not stored_name:
        return
    try:
        key = private_key(stored_name)
    except StorageKeyError:
        return
    get_storage(settings).delete(key)
