from datetime import date, datetime

from sqlalchemy import Date, DateTime, Enum, ForeignKey, Integer, String, Text
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.db.base import Base, TimestampMixin
from app.models.enums import EventCategory, GalleryCategory, PhotoStatus, ResourceCategory, ResourceType, Visibility
from app.models.session import LoginAttempt, MemberAuthState, MemberSession  # noqa: F401  (enregistre les tables)


class Event(TimestampMixin, Base):
    __tablename__ = "events"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    title: Mapped[str] = mapped_column(String(200), nullable=False)
    description: Mapped[str] = mapped_column(Text, nullable=False, default="")
    start_date: Mapped[datetime] = mapped_column(DateTime(timezone=True), nullable=False, index=True)
    end_date: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)
    location: Mapped[str | None] = mapped_column(String(200), nullable=True)
    category: Mapped[EventCategory] = mapped_column(Enum(EventCategory), nullable=False)
    image_path: Mapped[str | None] = mapped_column(String(300), nullable=True)
    visibility: Mapped[Visibility] = mapped_column(Enum(Visibility), nullable=False, default=Visibility.DRAFT, index=True)


class Article(TimestampMixin, Base):
    __tablename__ = "articles"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    title: Mapped[str] = mapped_column(String(200), nullable=False)
    excerpt: Mapped[str] = mapped_column(String(500), nullable=False, default="")
    content: Mapped[str] = mapped_column(Text, nullable=False, default="")
    published_on: Mapped[date] = mapped_column(Date, nullable=False, index=True)
    image_path: Mapped[str | None] = mapped_column(String(300), nullable=True)
    visibility: Mapped[Visibility] = mapped_column(Enum(Visibility), nullable=False, default=Visibility.DRAFT, index=True)


class Resource(TimestampMixin, Base):
    __tablename__ = "resources"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    title: Mapped[str] = mapped_column(String(200), nullable=False)
    description: Mapped[str | None] = mapped_column(Text, nullable=True)
    category: Mapped[ResourceCategory] = mapped_column(Enum(ResourceCategory), nullable=False)
    type: Mapped[ResourceType] = mapped_column(Enum(ResourceType), nullable=False)
    creator: Mapped[str | None] = mapped_column(String(200), nullable=True)
    resource_date: Mapped[date | None] = mapped_column(Date, nullable=True)
    file_size: Mapped[str | None] = mapped_column(String(30), nullable=True)
    file_path: Mapped[str | None] = mapped_column(String(300), nullable=True)
    external_url: Mapped[str | None] = mapped_column(String(500), nullable=True)
    # Un document n'est proposé au téléchargement que s'il est réellement présent
    is_available: Mapped[bool] = mapped_column(nullable=False, default=False)
    visibility: Mapped[Visibility] = mapped_column(Enum(Visibility), nullable=False, default=Visibility.DRAFT, index=True)


class GalleryAlbum(TimestampMixin, Base):
    __tablename__ = "gallery_albums"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    title: Mapped[str] = mapped_column(String(200), nullable=False)
    description: Mapped[str] = mapped_column(Text, nullable=False, default="")
    album_date: Mapped[date | None] = mapped_column(Date, nullable=True)
    season: Mapped[str | None] = mapped_column(String(9), nullable=True)
    category: Mapped[GalleryCategory] = mapped_column(Enum(GalleryCategory), nullable=False)
    visibility: Mapped[Visibility] = mapped_column(Enum(Visibility), nullable=False, default=Visibility.DRAFT, index=True)

    images: Mapped[list["GalleryImage"]] = relationship(
        back_populates="album", cascade="all, delete-orphan", order_by="GalleryImage.position"
    )


class GalleryImage(TimestampMixin, Base):
    __tablename__ = "gallery_images"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    album_id: Mapped[int] = mapped_column(ForeignKey("gallery_albums.id", ondelete="CASCADE"), nullable=False, index=True)
    position: Mapped[int] = mapped_column(Integer, nullable=False, default=0)
    alt: Mapped[str] = mapped_column(String(300), nullable=False)
    caption: Mapped[str | None] = mapped_column(String(300), nullable=True)
    src_path: Mapped[str | None] = mapped_column(String(300), nullable=True)
    thumbnail_path: Mapped[str | None] = mapped_column(String(300), nullable=True)
    width: Mapped[int] = mapped_column(Integer, nullable=False)
    height: Mapped[int] = mapped_column(Integer, nullable=False)
    # Une photo n'est jamais publiée sans autorisation explicite
    status: Mapped[PhotoStatus] = mapped_column(Enum(PhotoStatus), nullable=False, default=PhotoStatus.PENDING)

    album: Mapped[GalleryAlbum] = relationship(back_populates="images")


class SiteImage(TimestampMixin, Base):
    """
    Image affichée à un emplacement fixe d'une page (bannière, illustration).
    Sans ligne pour un emplacement, le site affiche son image par défaut.
    """

    __tablename__ = "site_images"

    # Valeur de SiteImageSlot, stockée en texte pour ajouter un emplacement sans migration d'enum
    slot: Mapped[str] = mapped_column(String(50), primary_key=True)
    src_path: Mapped[str] = mapped_column(String(300), nullable=False)
    alt: Mapped[str] = mapped_column(String(300), nullable=False)
    width: Mapped[int] = mapped_column(Integer, nullable=False)
    height: Mapped[int] = mapped_column(Integer, nullable=False)
