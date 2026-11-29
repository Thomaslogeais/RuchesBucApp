"""
Migration des données : ancienne base (PostgreSQL Neon, ou copie SQLite locale) → Cloudflare D1.

Outil TEMPORAIRE, lancé avec l'environnement Python de l'ancien backend (backend/.venv) ;
il sera supprimé avec backend/ une fois la migration terminée.

Produit un fichier SQL « miroir » : il vide les tables de contenu de D1 puis les remplit avec
les données de la source, en gardant les mêmes identifiants. Relançable sans doublon.
Non migrés (volontairement) : sessions de connexion et compteurs de tentatives.
Les fichiers (photos, PDF) restent dans R2 : rien à déplacer, les chemins sont identiques.

Usage (depuis la racine du projet) :
  backend\\.venv\\Scripts\\python.exe scripts\\migration\\export_to_d1.py --source "sqlite:///backend/data/ruches.db"
  backend\\.venv\\Scripts\\python.exe scripts\\migration\\export_to_d1.py --source "postgresql://..."   (Neon)
puis :
  npx wrangler d1 execute ruches-db --local  --file scripts/migration/out/d1-data.sql
  npx wrangler d1 execute ruches-db --remote --file scripts/migration/out/d1-data.sql
"""

import argparse
import sys
from datetime import date, datetime, timezone
from enum import Enum
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / "backend"))

from sqlalchemy import create_engine  # noqa: E402
from sqlalchemy.orm import Session  # noqa: E402

from app.models.content import Event, GalleryAlbum, GalleryImage, Resource, SiteImage  # noqa: E402

OUT = ROOT / "scripts" / "migration" / "out" / "d1-data.sql"


def normalize_url(url: str) -> str:
    """Neon fournit postgresql:// ; SQLAlchemy + psycopg attend postgresql+psycopg://."""
    for prefix in ("postgres://", "postgresql://"):
        if url.startswith(prefix):
            return "postgresql+psycopg://" + url[len(prefix):]
    return url


def sql(value: object) -> str:
    """Valeur SQL littérale (SQLite/D1)."""
    if value is None:
        return "NULL"
    if isinstance(value, bool):
        return "1" if value else "0"
    if isinstance(value, int):
        return str(value)
    if isinstance(value, Enum):
        return sql(value.value)
    if isinstance(value, datetime):
        moment = value if value.tzinfo else value.replace(tzinfo=timezone.utc)
        return sql(moment.astimezone(timezone.utc).strftime("%Y-%m-%dT%H:%M:%S.%f")[:-3] + "Z")
    if isinstance(value, date):
        return sql(value.isoformat())
    return "'" + str(value).replace("'", "''") + "'"


def day(value: datetime | None) -> str | None:
    """Les activités ne portent qu'un jour (AAAA-MM-JJ), en UTC comme dans l'ancienne API."""
    if value is None:
        return None
    moment = value if value.tzinfo else value.replace(tzinfo=timezone.utc)
    return moment.astimezone(timezone.utc).date().isoformat()


def insert(table: str, row: dict[str, object]) -> str:
    columns = ", ".join(f"`{name}`" for name in row)
    values = ", ".join(sql(value) for value in row.values())
    return f"INSERT INTO `{table}` ({columns}) VALUES ({values});"


def build(session: Session) -> tuple[list[str], dict[str, int]]:
    statements = [
        "-- Données migrées automatiquement (scripts/migration/export_to_d1.py). Ne pas modifier à la main.",
        # Ordre : enfants avant parents (clé étrangère des photos vers les albums)
        "DELETE FROM `gallery_images`;",
        "DELETE FROM `gallery_albums`;",
        "DELETE FROM `events`;",
        "DELETE FROM `resources`;",
        "DELETE FROM `site_images`;",
    ]
    counts: dict[str, int] = {}

    events = session.query(Event).order_by(Event.id).all()
    for e in events:
        statements.append(insert("events", {
            "id": e.id, "title": e.title, "description": e.description or "",
            "start_date": day(e.start_date), "end_date": day(e.end_date), "location": e.location,
            "category": e.category, "image_path": e.image_path, "visibility": e.visibility,
            "created_at": e.created_at, "updated_at": e.updated_at,
        }))
    counts["events"] = len(events)

    resources = session.query(Resource).order_by(Resource.id).all()
    for r in resources:
        statements.append(insert("resources", {
            "id": r.id, "title": r.title, "description": r.description, "category": r.category, "type": r.type,
            "creator": r.creator, "resource_date": r.resource_date, "file_size": r.file_size,
            "file_path": r.file_path, "external_url": r.external_url, "is_available": bool(r.is_available),
            "visibility": r.visibility, "created_at": r.created_at, "updated_at": r.updated_at,
        }))
    counts["resources"] = len(resources)

    albums = session.query(GalleryAlbum).order_by(GalleryAlbum.id).all()
    for a in albums:
        statements.append(insert("gallery_albums", {
            "id": a.id, "title": a.title, "description": a.description or "", "album_date": a.album_date,
            "season": a.season, "category": a.category, "visibility": a.visibility,
            "created_at": a.created_at, "updated_at": a.updated_at,
        }))
    counts["gallery_albums"] = len(albums)

    images = session.query(GalleryImage).order_by(GalleryImage.id).all()
    for i in images:
        statements.append(insert("gallery_images", {
            "id": i.id, "album_id": i.album_id, "position": i.position, "alt": i.alt, "caption": i.caption,
            "src_path": i.src_path, "thumbnail_path": i.thumbnail_path, "width": i.width, "height": i.height,
            "status": i.status, "created_at": i.created_at, "updated_at": i.updated_at,
        }))
    counts["gallery_images"] = len(images)

    site_images = session.query(SiteImage).order_by(SiteImage.slot).all()
    for s in site_images:
        statements.append(insert("site_images", {
            "slot": s.slot, "src_path": s.src_path, "alt": s.alt, "width": s.width, "height": s.height,
            "created_at": s.created_at, "updated_at": s.updated_at,
        }))
    counts["site_images"] = len(site_images)

    return statements, counts


def main() -> int:
    parser = argparse.ArgumentParser(description="Exporte l'ancienne base vers un fichier SQL pour D1.")
    parser.add_argument("--source", required=True, help="URL de la base source (sqlite:///... ou postgresql://...)")
    parser.add_argument("--out", default=str(OUT), help="Fichier SQL produit")
    args = parser.parse_args()

    engine = create_engine(normalize_url(args.source))
    with Session(engine) as session:  # lecture seule : aucune écriture dans la source
        statements, counts = build(session)
    engine.dispose()

    out = Path(args.out)
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_text("\n".join(statements) + "\n", encoding="utf-8")
    print(f"Fichier écrit : {out}")
    for table, count in counts.items():
        print(f"  {table} : {count}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
