import re

from fastapi import APIRouter, Depends, Response

from app.core.config import Settings, get_settings
from app.core.errors import ApiError
from app.services.storage import PUBLIC_FOLDERS, get_storage, public_key

router = APIRouter()

# Noms générés par le serveur : 32 caractères hexadécimaux + .jpg
MEDIA_NAME = re.compile(r"^[0-9a-f]{32}\.jpg$")


@router.get("/media/{folder}/{name}")
def get_media(folder: str, name: str, settings: Settings = Depends(get_settings)) -> Response:
    """
    Sert une image publiée (galerie ou page). Les noms étant aléatoires et jamais réutilisés,
    la réponse peut être mise en cache longtemps (par le navigateur et par Cloudflare).
    """
    if folder not in PUBLIC_FOLDERS or not MEDIA_NAME.fullmatch(name):
        raise ApiError(404, "not_found", "Image introuvable.")
    data = get_storage(settings).read(public_key(folder, name))
    if data is None:
        raise ApiError(404, "not_found", "Image introuvable.")
    return Response(
        content=data,
        media_type="image/jpeg",
        headers={"Cache-Control": "public, max-age=31536000, immutable", "X-Content-Type-Options": "nosniff"},
    )
