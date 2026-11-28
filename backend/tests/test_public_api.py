from datetime import date, datetime, timezone

from fastapi.testclient import TestClient
from sqlalchemy.orm import Session

from app.models.content import Article, Event, GalleryAlbum, GalleryImage, Resource
from app.models.enums import EventCategory, GalleryCategory, PhotoStatus, ResourceCategory, ResourceType, Visibility


def _event(db: Session, title: str, visibility: Visibility) -> None:
    db.add(
        Event(
            title=title,
            description="Description",
            start_date=datetime(2027, 5, 30, 10, 0, tzinfo=timezone.utc),
            category=EventCategory.FETE,
            visibility=visibility,
        )
    )
    db.commit()


def test_health_check_répond_ok(client: TestClient) -> None:
    response = client.get("/api/health")
    assert response.status_code == 200
    assert response.json()["status"] == "ok"


def test_événements_publics_n_exposent_jamais_les_contenus_privés(client: TestClient, db: Session) -> None:
    _event(db, "Public", Visibility.PUBLIC)
    _event(db, "Adhérents", Visibility.MEMBERS)
    _event(db, "Brouillon", Visibility.DRAFT)

    response = client.get("/api/events")

    assert response.status_code == 200
    titles = [item["title"] for item in response.json()]
    assert titles == ["Public"]
    assert "visibility" not in response.json()[0]


def test_actualité_privée_renvoie_404(client: TestClient, db: Session) -> None:
    article = Article(
        title="Brouillon",
        excerpt="",
        content="Contenu interne",
        published_on=date(2026, 1, 1),
        visibility=Visibility.DRAFT,
    )
    db.add(article)
    db.commit()

    assert client.get(f"/api/articles/{article.id}").status_code == 404
    assert client.get("/api/articles").json() == []


def test_ressource_non_disponible_ne_renvoie_pas_de_chemin(client: TestClient, db: Session) -> None:
    db.add(
        Resource(
            title="Guide",
            category=ResourceCategory.GUIDES,
            type=ResourceType.PDF,
            file_path="/documents/guide.pdf",
            is_available=False,
            visibility=Visibility.PUBLIC,
        )
    )
    db.commit()

    body = client.get("/api/resources").json()

    assert body[0]["title"] == "Guide"
    assert body[0]["file_path"] is None


def test_photo_en_attente_n_expose_pas_son_fichier(client: TestClient, db: Session) -> None:
    album = GalleryAlbum(
        title="Album",
        description="",
        category=GalleryCategory.RUCHER,
        visibility=Visibility.PUBLIC,
    )
    album.images.append(
        GalleryImage(
            alt="Photo en attente",
            src_path="/images/gallery/secret.jpg",
            thumbnail_path="/images/gallery/secret-thumb.jpg",
            width=800,
            height=600,
            status=PhotoStatus.PENDING,
        )
    )
    db.add(album)
    db.commit()

    body = client.get(f"/api/albums/{album.id}").json()

    # Une photo en attente n'est jamais renvoyée, ni elle ni ses chemins de fichier
    assert body["images"] == []
    assert body["photo_count"] == 0
    assert "secret" not in str(body)


def test_album_privé_renvoie_404(client: TestClient, db: Session) -> None:
    album = GalleryAlbum(title="Privé", description="", category=GalleryCategory.RUCHER, visibility=Visibility.MEMBERS)
    db.add(album)
    db.commit()

    assert client.get(f"/api/albums/{album.id}").status_code == 404
