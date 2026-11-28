from datetime import date

from fastapi import APIRouter, Depends, File, Form, UploadFile
from pydantic import BaseModel, ConfigDict, Field
from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.core.config import Settings, get_settings
from app.core.errors import ApiError
from app.db.session import get_db
from app.dependencies.admin import get_current_admin_session, require_admin_csrf
from app.models.content import GalleryAlbum, GalleryImage, Resource, SiteImage
from app.models.enums import GalleryCategory, PhotoStatus, ResourceCategory, SiteImageSlot, Visibility
from app.models.session import MemberSession
from app.services.media_cleanup import delete_private_file, delete_public_media
from app.services.media_service import public_media_path, store_image, store_private_document

router = APIRouter()


class PhotoPatch(BaseModel):
    """Modification d'une photo. 'status' = authorized uniquement après accord écrit de la personne."""

    model_config = ConfigDict(extra="forbid", str_strip_whitespace=True)
    alt: str | None = Field(default=None, min_length=3, max_length=300)
    caption: str | None = Field(default=None, max_length=300)
    status: PhotoStatus | None = None


class AlbumPatch(BaseModel):
    model_config = ConfigDict(extra="forbid", str_strip_whitespace=True)
    title: str | None = Field(default=None, min_length=1, max_length=200)
    description: str | None = Field(default=None, max_length=2000)
    album_date: date | None = None
    season: str | None = Field(default=None, pattern=r"^\d{4}-\d{4}$")
    category: GalleryCategory | None = None
    visibility: Visibility | None = None


class ResourcePatch(BaseModel):
    model_config = ConfigDict(extra="forbid", str_strip_whitespace=True)
    title: str | None = Field(default=None, min_length=1, max_length=200)
    description: str | None = Field(default=None, max_length=2000)
    category: ResourceCategory | None = None
    visibility: Visibility | None = None


@router.get("/admin/content")
def admin_content(
    _session: MemberSession = Depends(get_current_admin_session),
    db: Session = Depends(get_db),
) -> dict[str, object]:
    """Vue d'administration complète : y compris les contenus en brouillon ou en attente."""
    albums = [
        {
            "id": album.id,
            "title": album.title,
            "description": album.description,
            "album_date": album.album_date.isoformat() if album.album_date else None,
            "season": album.season,
            "category": album.category.value,
            "visibility": album.visibility.value,
            "photos": [
                {
                    "id": p.id,
                    "alt": p.alt,
                    "caption": p.caption,
                    "status": p.status.value,
                    "src_path": p.src_path,
                    "thumbnail_path": p.thumbnail_path,
                }
                for p in album.images
            ],
        }
        for album in db.query(GalleryAlbum).order_by(GalleryAlbum.id).all()
    ]
    resources = [
        {
            "id": r.id,
            "title": r.title,
            "description": r.description,
            "category": r.category.value,
            "type": r.type.value,
            "visibility": r.visibility.value,
            "is_available": r.is_available,
        }
        for r in db.query(Resource).order_by(Resource.id).all()
    ]
    return {"albums": albums, "resources": resources}


@router.patch("/admin/photos/{photo_id}")
def update_photo(
    photo_id: int,
    payload: PhotoPatch,
    _session: MemberSession = Depends(require_admin_csrf),
    db: Session = Depends(get_db),
) -> dict[str, object]:
    photo = db.get(GalleryImage, photo_id)
    if photo is None:
        raise ApiError(404, "not_found", "Photo introuvable.")
    for field, value in payload.model_dump(exclude_unset=True).items():
        setattr(photo, field, value)
    db.commit()
    return {"id": photo.id, "status": photo.status.value}


@router.delete("/admin/photos/{photo_id}", status_code=204)
def delete_photo(
    photo_id: int,
    _session: MemberSession = Depends(require_admin_csrf),
    db: Session = Depends(get_db),
    settings: Settings = Depends(get_settings),
) -> None:
    photo = db.get(GalleryImage, photo_id)
    if photo is None:
        raise ApiError(404, "not_found", "Photo introuvable.")
    delete_public_media(settings, photo.src_path)
    delete_public_media(settings, photo.thumbnail_path)
    db.delete(photo)
    db.commit()


@router.delete("/admin/albums/{album_id}", status_code=204)
def delete_album(
    album_id: int,
    _session: MemberSession = Depends(require_admin_csrf),
    db: Session = Depends(get_db),
    settings: Settings = Depends(get_settings),
) -> None:
    album = db.get(GalleryAlbum, album_id)
    if album is None:
        raise ApiError(404, "not_found", "Album introuvable.")
    for image in album.images:
        delete_public_media(settings, image.src_path)
        delete_public_media(settings, image.thumbnail_path)
    db.delete(album)
    db.commit()


@router.patch("/admin/resources/{resource_id}")
def update_resource(
    resource_id: int,
    payload: ResourcePatch,
    _session: MemberSession = Depends(require_admin_csrf),
    db: Session = Depends(get_db),
) -> dict[str, object]:
    resource = db.get(Resource, resource_id)
    if resource is None:
        raise ApiError(404, "not_found", "Ressource introuvable.")
    for field, value in payload.model_dump(exclude_unset=True).items():
        setattr(resource, field, value)
    db.commit()
    return {"id": resource.id, "visibility": resource.visibility.value}


@router.put("/admin/resources/{resource_id}/file")
async def replace_resource_file(
    resource_id: int,
    file: UploadFile = File(...),
    _session: MemberSession = Depends(require_admin_csrf),
    db: Session = Depends(get_db),
    settings: Settings = Depends(get_settings),
) -> dict[str, object]:
    """Remplace le PDF d'une ressource : le nouveau est stocké en privé, l'ancien est supprimé."""
    resource = db.get(Resource, resource_id)
    if resource is None:
        raise ApiError(404, "not_found", "Ressource introuvable.")
    data = await file.read(settings.upload_max_bytes + 1)
    new_name = store_private_document(settings, file.filename or "", data)
    old_name = resource.file_path
    resource.file_path = new_name
    resource.is_available = True
    db.commit()
    delete_private_file(settings, old_name)
    return {"id": resource.id, "is_available": True}


@router.delete("/admin/resources/{resource_id}", status_code=204)
def delete_resource(
    resource_id: int,
    _session: MemberSession = Depends(require_admin_csrf),
    db: Session = Depends(get_db),
    settings: Settings = Depends(get_settings),
) -> None:
    resource = db.get(Resource, resource_id)
    if resource is None:
        raise ApiError(404, "not_found", "Ressource introuvable.")
    delete_private_file(settings, resource.file_path)
    db.delete(resource)
    db.commit()


# ─── Photos de galerie ──────────────────────────────────────────────────────


@router.post("/admin/albums/{album_id}/photos", status_code=201)
async def upload_photo(
    album_id: int,
    file: UploadFile = File(...),
    alt: str = Form(..., min_length=3, max_length=300),
    caption: str | None = Form(default=None, max_length=300),
    _session: MemberSession = Depends(require_admin_csrf),
    db: Session = Depends(get_db),
    settings: Settings = Depends(get_settings),
) -> dict[str, object]:
    """Ajoute une photo à un album. Elle reste EN ATTENTE tant que l'admin ne la publie pas."""
    album = db.get(GalleryAlbum, album_id)
    if album is None:
        raise ApiError(404, "not_found", "Album introuvable.")
    data = await file.read(settings.upload_max_bytes + 1)
    stored = store_image(settings, data, folder="gallery")
    last_position = db.scalar(select(func.max(GalleryImage.position)).where(GalleryImage.album_id == album_id))
    photo = GalleryImage(
        album_id=album_id,
        position=(last_position or 0) + 1,
        alt=alt.strip(),
        caption=caption.strip() if caption and caption.strip() else None,
        src_path=public_media_path("gallery", stored.src_name),
        thumbnail_path=public_media_path("gallery", stored.thumbnail_name) if stored.thumbnail_name else None,
        width=stored.width,
        height=stored.height,
        status=PhotoStatus.PENDING,
    )
    db.add(photo)
    db.commit()
    return {"id": photo.id, "status": photo.status.value}


@router.put("/admin/photos/{photo_id}/file")
async def replace_photo_file(
    photo_id: int,
    file: UploadFile = File(...),
    _session: MemberSession = Depends(require_admin_csrf),
    db: Session = Depends(get_db),
    settings: Settings = Depends(get_settings),
) -> dict[str, object]:
    """
    Remplace l'image d'une photo. La photo repasse EN ATTENTE : la nouvelle image peut montrer
    d'autres personnes, l'autorisation doit donc être confirmée à nouveau.
    """
    photo = db.get(GalleryImage, photo_id)
    if photo is None:
        raise ApiError(404, "not_found", "Photo introuvable.")
    data = await file.read(settings.upload_max_bytes + 1)
    stored = store_image(settings, data, folder="gallery")
    old_paths = (photo.src_path, photo.thumbnail_path)
    photo.src_path = public_media_path("gallery", stored.src_name)
    photo.thumbnail_path = public_media_path("gallery", stored.thumbnail_name) if stored.thumbnail_name else None
    photo.width = stored.width
    photo.height = stored.height
    photo.status = PhotoStatus.PENDING
    db.commit()
    for path in old_paths:
        delete_public_media(settings, path)
    return {"id": photo.id, "status": photo.status.value}


@router.patch("/admin/albums/{album_id}")
def update_album(
    album_id: int,
    payload: AlbumPatch,
    _session: MemberSession = Depends(require_admin_csrf),
    db: Session = Depends(get_db),
) -> dict[str, object]:
    album = db.get(GalleryAlbum, album_id)
    if album is None:
        raise ApiError(404, "not_found", "Album introuvable.")
    for field, value in payload.model_dump(exclude_unset=True).items():
        setattr(album, field, value)
    db.commit()
    return {"id": album.id, "visibility": album.visibility.value}


# ─── Images des pages du site ───────────────────────────────────────────────


def _site_image_out(image: SiteImage) -> dict[str, object]:
    return {
        "slot": image.slot,
        "src_path": image.src_path,
        "alt": image.alt,
        "width": image.width,
        "height": image.height,
    }


@router.get("/admin/site-images")
def admin_site_images(
    _session: MemberSession = Depends(get_current_admin_session),
    db: Session = Depends(get_db),
) -> list[dict[str, object]]:
    return [_site_image_out(image) for image in db.query(SiteImage).order_by(SiteImage.slot).all()]


@router.put("/admin/site-images/{slot}")
async def replace_site_image(
    slot: SiteImageSlot,
    file: UploadFile = File(...),
    alt: str = Form(..., min_length=3, max_length=300),
    _session: MemberSession = Depends(require_admin_csrf),
    db: Session = Depends(get_db),
    settings: Settings = Depends(get_settings),
) -> dict[str, object]:
    """
    Remplace l'image d'un emplacement de page. Elle est publiée immédiatement.
    Volontairement, aucune route ne supprime une image de page : elle ne peut qu'être remplacée.
    """
    data = await file.read(settings.upload_max_bytes + 1)
    # Pas de miniature : elle n'est pas utilisée pour les images de page
    stored = store_image(settings, data, folder="site", make_thumbnail=False)
    image = db.get(SiteImage, slot.value)
    old_path = image.src_path if image else None
    if image is None:
        image = SiteImage(slot=slot.value)
        db.add(image)
    image.src_path = public_media_path("site", stored.src_name)
    image.alt = alt.strip()
    image.width = stored.width
    image.height = stored.height
    db.commit()
    delete_public_media(settings, old_path)
    return _site_image_out(image)
