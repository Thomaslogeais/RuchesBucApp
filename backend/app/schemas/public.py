from datetime import date, datetime

from pydantic import BaseModel, ConfigDict

from app.models.enums import EventCategory, GalleryCategory, PhotoStatus, ResourceCategory, ResourceType


class PublicEventOut(BaseModel):
    """Événement public. Ne contient jamais la visibilité ni de données internes."""

    model_config = ConfigDict(from_attributes=True)

    id: int
    title: str
    description: str
    start_date: datetime
    end_date: datetime | None
    location: str | None
    category: EventCategory
    image_path: str | None


class PublicArticleOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    title: str
    excerpt: str
    content: str
    published_on: date
    image_path: str | None


class PublicArticleSummaryOut(BaseModel):
    """Version allégée d'un article, pour les listes."""

    model_config = ConfigDict(from_attributes=True)

    id: int
    title: str
    excerpt: str
    published_on: date
    image_path: str | None


class PublicResourceOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    title: str
    description: str | None
    category: ResourceCategory
    type: ResourceType
    creator: str | None
    resource_date: date | None
    file_size: str | None
    # Jamais de nom de fichier interne : seulement l'existence d'un document téléchargeable
    file_path: str | None = None
    has_file: bool = False
    external_url: str | None


class PublicPhotoOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    alt: str
    caption: str | None
    src_path: str | None
    thumbnail_path: str | None
    width: int
    height: int
    status: PhotoStatus


class PublicAlbumSummaryOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    title: str
    description: str
    album_date: date | None
    season: str | None
    category: GalleryCategory
    # Calculés par la route : nombre de photos autorisées et miniature de couverture
    photo_count: int = 0
    cover_thumbnail_path: str | None = None


class PublicAlbumOut(PublicAlbumSummaryOut):
    images: list[PublicPhotoOut]


class PublicSiteImageOut(BaseModel):
    """Image d'un emplacement de page (bannière, illustration)."""

    model_config = ConfigDict(from_attributes=True)

    slot: str
    src_path: str
    alt: str
    width: int
    height: int
