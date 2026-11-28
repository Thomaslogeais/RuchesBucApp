"""
Import initial du contenu vérifié (audit du site officiel, novembre 2026) dans la base.

Reprend à l'identique les données qui étaient affichées depuis le frontend :
- frontend/src/data/association-events.ts  → événements
- frontend/src/data/resources.ts           → ressources (PDF à téléverser ensuite depuis l'admin)
- frontend/src/data/gallery-albums.ts      → albums (sans photo : à ajouter depuis l'admin)

Sans risque de doublon : chaque table n'est remplie que si elle est VIDE.
Usage (depuis backend/) :  python -m app.seed_content
"""

from datetime import date, datetime, timezone

from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.db.session import SessionLocal
from app.models.content import Event, GalleryAlbum, Resource
from app.models.enums import EventCategory, GalleryCategory, ResourceCategory, ResourceType, Visibility


def _day(iso: str) -> datetime:
    """Date seule (jour connu, heure inconnue) stockée à minuit UTC ; le site n'affiche que le jour."""
    return datetime.fromisoformat(iso).replace(tzinfo=timezone.utc)


EVENTS = [
    {
        "title": "Forum des associations de Buc",
        "description": "Participation de l’association au forum des associations de Buc, pour échanger avec les personnes souhaitant rejoindre l’association.",
        "start_date": _day("2026-09-05"),
        "location": "Buc",
        "category": EventCategory.FORUM,
    },
    {
        "title": "Fête de l’Abeille",
        "description": "Participation de l’association à la Fête de l’Abeille au Château de Buc.",
        "start_date": _day("2027-05-30"),
        "location": "Château de Buc",
        "category": EventCategory.FETE,
    },
    {
        "title": "Master Classe « Élevage de Reine »",
        "description": "Master Classe organisée en partenariat avec Les Ruchers de Jouy, chez un apiculteur de Gometz-La-Ville.",
        "start_date": _day("2020-03-07"),
        "location": "Gometz-La-Ville (91400)",
        "category": EventCategory.FORMATION,
    },
    {
        "title": "Première récolte collective",
        "description": "Première miellée collective de l’association, à la Maison des Associations de Buc.",
        "start_date": _day("2019-07-21"),
        "location": "Maison des Associations de Buc",
        "category": EventCategory.RECOLTE,
    },
]

RESOURCES = [
    {"title": "Guide des bonnes pratiques de mise en hivernage des colonies", "category": ResourceCategory.GUIDES, "type": ResourceType.PDF, "file_size": "139.9 KB"},
    {"title": "Guide d’apiculture pour les débutants", "category": ResourceCategory.GUIDES, "type": ResourceType.PDF, "file_size": "5.2 MB"},
    {"title": "Calcul du poids théorique d’une ruche", "category": ResourceCategory.DOCUMENTATION, "type": ResourceType.PDF, "file_size": "9.5 KB"},
    {"title": "Fiche de visite vierge (ruches collectives)", "category": ResourceCategory.DOCUMENTATION, "type": ResourceType.PDF, "file_size": "75.3 KB"},
    {"title": "Analyse de miel de printemps (CETAM, décembre 2022)", "category": ResourceCategory.DOCUMENTATION, "type": ResourceType.PDF, "resource_date": date(2022, 12, 1), "file_size": "279 KB"},
    {"title": "Analyse de miel d’été (CETAM, décembre 2022)", "category": ResourceCategory.DOCUMENTATION, "type": ResourceType.PDF, "resource_date": date(2022, 12, 1), "file_size": "280 KB"},
    {
        "title": "Piégeage de Vespa velutina nigrithorax au printemps",
        "description": "Conférence sur le piégeage du frelon asiatique au printemps.",
        "category": ResourceCategory.VIDEOS,
        "type": ResourceType.VIDEO,
        "resource_date": date(2021, 1, 18),
        "creator": "Dr Étienne Calais (GDSAIF)",
    },
    {
        "title": "La Visite Sanitaire Apicole (TSA)",
        "description": "Présentation de la visite sanitaire apicole par des experts du GDSAIF.",
        "category": ResourceCategory.VIDEOS,
        "type": ResourceType.VIDEO,
        "resource_date": date(2021, 2, 8),
        "creator": "Dr Odile Fage, Isabelle Aimonetti, Olivier Miens (GDSAIF)",
    },
    {
        "title": "MOOC « Abeille et Environnement »",
        "description": "Un cours en ligne ouvert à tous les publics : étudiants, apiculteurs amateurs ou professionnels, citoyens.",
        "category": ResourceCategory.LIENS,
        "type": ResourceType.EXTERNAL_LINK,
        "external_url": "https://www.fun-mooc.fr/",
    },
]

# Date au jour près uniquement quand elle est connue ; sinon None (aucune date inventée)
ALBUMS = [
    {"title": "Repas de rentrée 2024", "description": "Accueil des nouveaux adhérents et repas de rentrée de l’association.", "album_date": None, "season": "2024-2025", "category": GalleryCategory.EVENEMENT},
    {"title": "Repas de rentrée 2022", "description": "Accueil des nouveaux adhérents lors du repas de rentrée.", "album_date": date(2022, 10, 1), "season": "2022-2023", "category": GalleryCategory.EVENEMENT},
    {"title": "Montage des cires et dégustation de miels", "description": "Apprentissage collectif du montage des cires sur cadres filés, suivi d’une dégustation de miels rapportés par les adhérents.", "album_date": date(2022, 3, 29), "season": "2021-2022", "category": GalleryCategory.FORMATION},
    {"title": "Construction de la cabane du Pré Clos", "description": "Un chantier collectif, de l’assemblage à la mise en peinture.", "album_date": None, "season": "2021-2022", "category": GalleryCategory.CHANTIER},
    {"title": "Potager en permaculture", "description": "Aménagement d’un potager en permaculture au rucher, et création d’une spirale aromatique.", "album_date": date(2021, 3, 7), "season": "2020-2021", "category": GalleryCategory.RUCHER},
    {"title": "Arrivée des essaims", "description": "Installation des nouveaux essaims dans des ruchettes, puis transfert d’une colonie vers une ruche de l’association.", "album_date": date(2021, 4, 4), "season": "2020-2021", "category": GalleryCategory.RUCHER},
    {"title": "Master Classe « Élevage de Reine »", "description": "Formation organisée chez un apiculteur de Gometz-La-Ville, avec Les Ruchers de Jouy.", "album_date": date(2020, 3, 7), "season": "2019-2020", "category": GalleryCategory.FORMATION},
    {"title": "Première récolte collective", "description": "Première récolte à la Maison des Associations de Buc, suivie de l’extraction du miel.", "album_date": date(2020, 7, 21), "season": "2019-2020", "category": GalleryCategory.RECOLTE},
]


def _is_empty(db: Session, model: type) -> bool:
    return (db.scalar(select(func.count()).select_from(model)) or 0) == 0


def seed(db: Session) -> dict[str, int]:
    """Remplit chaque table vide avec le contenu vérifié. Renvoie le nombre de lignes ajoutées par table."""
    added = {"events": 0, "resources": 0, "albums": 0}
    if _is_empty(db, Event):
        db.add_all(Event(visibility=Visibility.PUBLIC, **item) for item in EVENTS)
        added["events"] = len(EVENTS)
    if _is_empty(db, Resource):
        # Aucun PDF n'est encore présent : is_available=False, à téléverser depuis l'admin
        db.add_all(Resource(visibility=Visibility.PUBLIC, is_available=False, **item) for item in RESOURCES)
        added["resources"] = len(RESOURCES)
    if _is_empty(db, GalleryAlbum):
        db.add_all(GalleryAlbum(visibility=Visibility.PUBLIC, **item) for item in ALBUMS)
        added["albums"] = len(ALBUMS)
    db.commit()
    return added


if __name__ == "__main__":
    with SessionLocal() as session:
        result = seed(session)
    for table, count in result.items():
        print(f"{table}: {count} ajouté(s)" if count else f"{table}: déjà rempli, rien ajouté")
