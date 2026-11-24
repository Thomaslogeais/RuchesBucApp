from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.db.session import get_db
from app.repositories.public_content import list_public_events
from app.schemas.public import PublicEventOut

router = APIRouter()


@router.get("", response_model=list[PublicEventOut])
def get_events(db: Session = Depends(get_db)) -> list[PublicEventOut]:
    """Événements publics, triés par date. Les événements non publics ne sont jamais renvoyés."""
    return [PublicEventOut.model_validate(event) for event in list_public_events(db)]
