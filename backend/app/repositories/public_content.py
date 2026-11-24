from sqlalchemy import select
from sqlalchemy.orm import Session, selectinload

from app.models.content import Article, Event, GalleryAlbum, Resource
from app.models.enums import Visibility

# Toutes les requêtes publiques passent par ce module : le filtre de visibilité est
# appliqué ici, une seule fois, et ne peut pas être oublié dans une route.


def list_public_events(db: Session) -> list[Event]:
    stmt = select(Event).where(Event.visibility == Visibility.PUBLIC).order_by(Event.start_date)
    return list(db.scalars(stmt))


def list_public_articles(db: Session) -> list[Article]:
    stmt = select(Article).where(Article.visibility == Visibility.PUBLIC).order_by(Article.published_on.desc())
    return list(db.scalars(stmt))


def get_public_article(db: Session, article_id: int) -> Article | None:
    stmt = select(Article).where(Article.id == article_id, Article.visibility == Visibility.PUBLIC)
    return db.scalars(stmt).first()


def list_public_resources(db: Session) -> list[Resource]:
    stmt = select(Resource).where(Resource.visibility == Visibility.PUBLIC).order_by(Resource.title)
    return list(db.scalars(stmt))


def list_public_albums(db: Session) -> list[GalleryAlbum]:
    stmt = (
        select(GalleryAlbum)
        .where(GalleryAlbum.visibility == Visibility.PUBLIC)
        .order_by(GalleryAlbum.album_date.desc())
    )
    return list(db.scalars(stmt))


def get_public_album(db: Session, album_id: int) -> GalleryAlbum | None:
    stmt = (
        select(GalleryAlbum)
        .options(selectinload(GalleryAlbum.images))
        .where(GalleryAlbum.id == album_id, GalleryAlbum.visibility == Visibility.PUBLIC)
    )
    return db.scalars(stmt).first()
