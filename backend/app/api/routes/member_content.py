import re
from pathlib import Path

from fastapi import APIRouter, Depends, Response
from fastapi.responses import FileResponse
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.config import Settings, get_settings
from app.core.errors import ApiError
from app.db.session import get_db
from app.dependencies.member import get_current_member_session
from app.models.content import Resource
from app.models.enums import Visibility
from app.models.session import MemberSession

router = APIRouter()

# Seuls des noms de fichiers simples sont autorisés : pas de séparateur, pas de "..",
# pas de chemin absolu. Protection contre le path traversal.
SAFE_FILENAME = re.compile(r"^[A-Za-z0-9][A-Za-z0-9._ -]{0,120}$")


def _private_root(settings: Settings) -> Path:
    return Path(settings.private_files_dir).resolve()


def _resolve_private_file(settings: Settings, filename: str) -> Path:
    """
    Résout un fichier privé en garantissant qu'il reste dans le dossier privé.
    Double contrôle : nom validé par expression régulière, puis chemin résolu
    vérifié comme descendant du dossier racine.
    """
    if not SAFE_FILENAME.fullmatch(filename) or ".." in filename:
        raise ApiError(404, "not_found", "Document introuvable.")
    root = _private_root(settings)
    candidate = (root / filename).resolve()
    if root not in candidate.parents or not candidate.is_file():
        raise ApiError(404, "not_found", "Document introuvable.")
    return candidate


def _no_cache_headers(response: Response) -> None:
    # Réponses privées : jamais stockées par un cache intermédiaire ou le navigateur
    response.headers["Cache-Control"] = "private, no-store, max-age=0"
    response.headers["Pragma"] = "no-cache"
    response.headers["X-Content-Type-Options"] = "nosniff"


@router.get("/member/resources")
def member_resources(
    response: Response,
    session: MemberSession = Depends(get_current_member_session),
    db: Session = Depends(get_db),
) -> list[dict[str, object]]:
    """Ressources visibles par les adhérents : publiques ET réservées aux membres."""
    _no_cache_headers(response)
    stmt = select(Resource).where(Resource.visibility.in_([Visibility.PUBLIC, Visibility.MEMBERS]))
    return [
        {
            "id": item.id,
            "title": item.title,
            "description": item.description,
            "category": item.category.value,
            "type": item.type.value,
            "visibility": item.visibility.value,
            "is_available": item.is_available,
        }
        for item in db.scalars(stmt)
    ]


@router.get("/member/documents/{resource_id}")
def member_document(
    resource_id: int,
    response: Response,
    session: MemberSession = Depends(get_current_member_session),
    settings: Settings = Depends(get_settings),
    db: Session = Depends(get_db),
) -> FileResponse:
    """
    Téléchargement d'un document privé par identifiant de ressource. L'autorisation est vérifiée
    à chaque requête (session) ; le nom de fichier n'est jamais fourni par le client.
    """
    resource = db.get(Resource, resource_id)
    if (
        resource is None
        or resource.visibility not in (Visibility.PUBLIC, Visibility.MEMBERS)
        or not resource.is_available
        or not resource.file_path
    ):
        raise ApiError(404, "not_found", "Document introuvable.")
    # Un chemin stocké en base doit être un simple nom de fichier : tout séparateur ou ".."
    # est refusé explicitement, sans le tronquer silencieusement.
    raw_path = resource.file_path
    if "/" in raw_path or "\\" in raw_path or ".." in raw_path:
        raise ApiError(404, "not_found", "Document introuvable.")
    path = _resolve_private_file(settings, raw_path)
    # Les en-têtes doivent être posés sur la réponse effectivement renvoyée (FileResponse
    # ignore ceux du paramètre Response injecté par FastAPI)
    file_response = FileResponse(path, filename=path.name, media_type="application/octet-stream")
    file_response.headers["Cache-Control"] = "private, no-store, max-age=0"
    file_response.headers["Pragma"] = "no-cache"
    file_response.headers["X-Content-Type-Options"] = "nosniff"
    return file_response
