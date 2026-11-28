import io
import secrets
from dataclasses import dataclass
from pathlib import Path

from PIL import Image, ImageOps, UnidentifiedImageError

from app.core.config import Settings
from app.core.errors import ApiError
from app.services.storage import PUBLIC_FOLDERS, get_storage, private_key, public_key

# Formats d'image acceptés, vérifiés par leur CONTENU (pas par leur extension)
ALLOWED_IMAGE_FORMATS = {"JPEG": ".jpg", "PNG": ".png", "WEBP": ".webp"}
# Pixels max : protège contre les « bombes de décompression »
MAX_IMAGE_PIXELS = 40_000_000
# Largeur max des photos publiées (les originaux ne sont pas publiés)
MAX_PUBLISHED_WIDTH = 1920
THUMBNAIL_WIDTH = 480

PDF_MAGIC = b"%PDF-"
ALLOWED_DOCUMENT_EXTENSIONS = {".pdf"}


@dataclass(frozen=True)
class StoredImage:
    src_name: str
    thumbnail_name: str | None
    width: int
    height: int


def _random_name(extension: str) -> str:
    """Nom aléatoire : aucun nom d'origine n'est conservé ni servi."""
    return f"{secrets.token_hex(16)}{extension}"


# Sous-dossiers publics autorisés : photos de galerie et images des pages du site
PUBLIC_MEDIA_FOLDERS = PUBLIC_FOLDERS


def _jpeg_bytes(image: Image.Image, quality: int) -> bytes:
    buffer = io.BytesIO()
    image.save(buffer, format="JPEG", quality=quality, optimize=True, exif=b"")
    return buffer.getvalue()


def public_media_path(folder: str, name: str) -> str:
    """Chemin public (servi sous /media) d'un fichier enregistré par store_image."""
    return f"/media/{folder}/{name}"


def store_image(settings: Settings, data: bytes, folder: str = "gallery", make_thumbnail: bool = True) -> StoredImage:
    """
    Valide, réencode et enregistre une photo dans le stockage public des médias.
    - taille limitée ; - format vérifié par le contenu ; - pixels limités ;
    - réencodage : supprime métadonnées (GPS, appareil) et tout contenu caché ;
    - une version large et une miniature sont produites.
    """
    if folder not in PUBLIC_MEDIA_FOLDERS:
        raise ValueError(f"Dossier média non autorisé : {folder}")
    if len(data) > settings.upload_max_bytes:
        raise ApiError(413, "file_too_large", "Le fichier dépasse la taille maximale autorisée.")

    try:
        Image.MAX_IMAGE_PIXELS = MAX_IMAGE_PIXELS
        probe = Image.open(io.BytesIO(data))
        image_format = probe.format
        probe.verify()  # détecte les fichiers corrompus ou tronqués
    except (UnidentifiedImageError, Image.DecompressionBombError, OSError, SyntaxError) as exc:
        raise ApiError(415, "unsupported_media", "Fichier image invalide ou non pris en charge.") from exc

    if image_format not in ALLOWED_IMAGE_FORMATS:
        raise ApiError(415, "unsupported_media", "Formats acceptés : JPEG, PNG, WebP.")

    # Réouverture après verify() (verify consomme le flux)
    image = Image.open(io.BytesIO(data))
    image.load()
    # Respecte l'orientation des photos de téléphone avant de supprimer les métadonnées EXIF
    image = ImageOps.exif_transpose(image)
    image = image.convert("RGB")  # supprime le canal alpha et les profils embarqués

    if image.width > MAX_PUBLISHED_WIDTH:
        ratio = MAX_PUBLISHED_WIDTH / image.width
        image = image.resize((MAX_PUBLISHED_WIDTH, round(image.height * ratio)), Image.Resampling.LANCZOS)

    storage = get_storage(settings)
    src_name = _random_name(".jpg")
    storage.save(public_key(folder, src_name), _jpeg_bytes(image, 85), "image/jpeg")

    thumb_name: str | None = None
    if make_thumbnail:
        thumb_name = _random_name(".jpg")
        thumb = image.copy()
        thumb.thumbnail((THUMBNAIL_WIDTH, THUMBNAIL_WIDTH * 2))
        storage.save(public_key(folder, thumb_name), _jpeg_bytes(thumb, 80), "image/jpeg")

    return StoredImage(src_name=src_name, thumbnail_name=thumb_name, width=image.width, height=image.height)


def store_private_document(settings: Settings, original_name: str, data: bytes) -> str:
    """
    Enregistre un document privé (PDF) dans le stockage NON PUBLIC.
    Le nom d'origine n'est jamais utilisé comme nom de stockage (anti path traversal).
    """
    if len(data) > settings.upload_max_bytes:
        raise ApiError(413, "file_too_large", "Le fichier dépasse la taille maximale autorisée.")
    extension = Path(original_name).suffix.lower()
    if extension not in ALLOWED_DOCUMENT_EXTENSIONS or not data.startswith(PDF_MAGIC):
        raise ApiError(415, "unsupported_media", "Seuls les documents PDF valides sont acceptés.")

    stored_name = _random_name(".pdf")
    get_storage(settings).save(private_key(stored_name), data, "application/pdf")
    return stored_name
