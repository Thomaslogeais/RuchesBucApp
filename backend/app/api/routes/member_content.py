import re

from fastapi import APIRouter, Depends, Response
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.config import Settings, get_settings
from app.core.errors import ApiError
from app.db.session import get_db
from app.dependencies.member import get_current_member_session
from app.models.content import Resource
from app.models.enums import Visibility
from app.models.session import MemberSession
from app.services.storage import StorageKeyError, get_storage, private_key

router = APIRouter()

# Seuls des noms de fichiers simples sont autorisés : pas de séparateur, pas de "..",
# pas de chemin absolu. Protection contre le path traversal.
SAFE_FILENAME = re.compile(r"^[A-Za-z0-9][A-Za-z0-9._ -]{0,120}$")


def read_private_document(settings: Settings, filename: str) -> bytes:
    """
    Lit un document privé par son nom stocké en base. Le nom est validé (expression régulière,
    pas de séparateur ni de "..") avant tout accès au stockage.
    """
    if not SAFE_FILENAME.fullmatch(filename) or ".." in filename or "/" in filename or "\\" in filename:
        raise ApiError(404, "not_found", "Document introuvable.")
    try:
        data = get_storage(settings).read(private_key(filename))
    except StorageKeyError as exc:
        raise ApiError(404, "not_found", "Document introuvable.") from exc
    if data is None:
        raise ApiError(404, "not_found", "Document introuvable.")
    return data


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
) -> Response:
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
    data = read_private_document(settings, raw_path)
    file_response = Response(
        content=data,
        media_type="application/octet-stream",
        headers={"Content-Disposition": f'attachment; filename="document-{resource.id}.pdf"'},
    )
    file_response.headers["Cache-Control"] = "private, no-store, max-age=0"
    file_response.headers["Pragma"] = "no-cache"
    file_response.headers["X-Content-Type-Options"] = "nosniff"
    return file_response
