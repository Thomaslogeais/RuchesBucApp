from fastapi import APIRouter, Depends, Response
from sqlalchemy.orm import Session

from app.api.routes.member_content import read_private_document
from app.core.config import Settings, get_settings
from app.core.errors import ApiError
from app.db.session import get_db
from app.models.content import Resource
from app.models.enums import Visibility
from app.repositories.public_content import list_public_resources
from app.schemas.public import PublicResourceOut

router = APIRouter()


def _to_out(resource: Resource) -> PublicResourceOut:
    item = PublicResourceOut.model_validate(resource)
    # Le nom de fichier interne n'est jamais exposé : seulement l'existence du document
    item.file_path = None
    item.has_file = bool(resource.is_available and resource.file_path)
    return item


@router.get("", response_model=list[PublicResourceOut])
def get_resources(db: Session = Depends(get_db)) -> list[PublicResourceOut]:
    """Ressources publiques uniquement."""
    return [_to_out(resource) for resource in list_public_resources(db)]


@router.get("/{resource_id}/file")
def get_resource_file(
    resource_id: int,
    db: Session = Depends(get_db),
    settings: Settings = Depends(get_settings),
) -> Response:
    """Téléchargement d'un document PUBLIC disponible. Les documents réservés passent par l'espace adhérents."""
    resource = db.get(Resource, resource_id)
    if (
        resource is None
        or resource.visibility != Visibility.PUBLIC
        or not resource.is_available
        or not resource.file_path
    ):
        raise ApiError(404, "not_found", "Document introuvable.")
    data = read_private_document(settings, resource.file_path)
    response_file = Response(
        content=data,
        media_type="application/pdf",
        headers={"Content-Disposition": f'attachment; filename="document-{resource.id}.pdf"'},
    )
    response_file.headers["Cache-Control"] = "public, max-age=3600"
    return response_file
