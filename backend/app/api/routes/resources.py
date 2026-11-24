from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.db.session import get_db
from app.repositories.public_content import list_public_resources
from app.schemas.public import PublicResourceOut

router = APIRouter()


@router.get("", response_model=list[PublicResourceOut])
def get_resources(db: Session = Depends(get_db)) -> list[PublicResourceOut]:
    """Ressources publiques. Le chemin d'un fichier n'est renvoyé que si le fichier est disponible."""
    results: list[PublicResourceOut] = []
    for resource in list_public_resources(db):
        item = PublicResourceOut.model_validate(resource)
        if not resource.is_available:
            item.file_path = None
        results.append(item)
    return results
