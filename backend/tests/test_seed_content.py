from fastapi.testclient import TestClient
from sqlalchemy.orm import Session

from app.models.content import Event, GalleryAlbum, Resource
from app.seed_content import ALBUMS, EVENTS, RESOURCES, seed


def test_import_initial_remplit_les_tables_vides(db: Session, client: TestClient) -> None:
    assert seed(db) == {"events": len(EVENTS), "resources": len(RESOURCES), "albums": len(ALBUMS)}

    events = client.get("/api/events").json()
    assert {e["title"] for e in events} >= {"Forum des associations de Buc", "Fête de l’Abeille"}
    resources = client.get("/api/resources").json()
    assert len(resources) == len(RESOURCES)
    # Aucun PDF n'est encore présent : pas de faux téléchargement
    assert not any(r["has_file"] for r in resources)
    assert len(client.get("/api/albums").json()) == len(ALBUMS)


def test_import_initial_ne_crée_jamais_de_doublon(db: Session) -> None:
    seed(db)
    assert seed(db) == {"events": 0, "resources": 0, "albums": 0}
    assert db.query(Event).count() == len(EVENTS)
    assert db.query(Resource).count() == len(RESOURCES)
    assert db.query(GalleryAlbum).count() == len(ALBUMS)
