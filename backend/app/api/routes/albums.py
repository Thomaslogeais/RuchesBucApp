from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.core.errors import ApiError
from app.db.session import get_db
from app.models.content import GalleryAlbum
from app.models.enums import PhotoStatus
from app.repositories.public_content import get_public_album, list_public_albums
from app.schemas.public import PublicAlbumOut, PublicAlbumSummaryOut, PublicPhotoOut

router = APIRouter()


def _summary(album: GalleryAlbum) -> PublicAlbumSummaryOut:
    authorized = [image for image in album.images if image.status == PhotoStatus.AUTHORIZED]
    summary = PublicAlbumSummaryOut.model_validate(album)
    summary.photo_count = len(authorized)
    summary.cover_thumbnail_path = authorized[0].thumbnail_path if authorized else None
    return summary


@router.get("", response_model=list[PublicAlbumSummaryOut])
def get_albums(db: Session = Depends(get_db)) -> list[PublicAlbumSummaryOut]:
    return [_summary(album) for album in list_public_albums(db)]


@router.get("/{album_id}", response_model=PublicAlbumOut)
def get_album(album_id: int, db: Session = Depends(get_db)) -> PublicAlbumOut:
    album = get_public_album(db, album_id)
    if album is None:
        raise ApiError(404, "not_found", "Cet album n'existe pas.")
    # Seules les photos autorisées sont renvoyées : les photos en attente ne sont jamais publiques
    photos = [
        PublicPhotoOut.model_validate(image)
        for image in album.images
        if image.status == PhotoStatus.AUTHORIZED
    ]
    return PublicAlbumOut(**_summary(album).model_dump(), images=photos)
