from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.core.errors import ApiError
from app.db.session import get_db
from app.models.enums import PhotoStatus
from app.repositories.public_content import get_public_album, list_public_albums
from app.schemas.public import PublicAlbumOut, PublicAlbumSummaryOut, PublicPhotoOut

router = APIRouter()


@router.get("", response_model=list[PublicAlbumSummaryOut])
def get_albums(db: Session = Depends(get_db)) -> list[PublicAlbumSummaryOut]:
    return [PublicAlbumSummaryOut.model_validate(album) for album in list_public_albums(db)]


@router.get("/{album_id}", response_model=PublicAlbumOut)
def get_album(album_id: int, db: Session = Depends(get_db)) -> PublicAlbumOut:
    album = get_public_album(db, album_id)
    if album is None:
        raise ApiError(404, "not_found", "Cet album n'existe pas.")
    # Une photo en attente d'autorisation n'expose jamais son fichier
    photos: list[PublicPhotoOut] = []
    for image in album.images:
        photo = PublicPhotoOut.model_validate(image)
        if image.status != PhotoStatus.AUTHORIZED:
            photo.src_path = None
            photo.thumbnail_path = None
        photos.append(photo)
    summary = PublicAlbumSummaryOut.model_validate(album)
    return PublicAlbumOut(**summary.model_dump(), images=photos)
