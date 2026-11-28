from fastapi import APIRouter, Depends, Response
from sqlalchemy.orm import Session

from app.db.session import get_db
from app.models.content import SiteImage
from app.schemas.public import PublicSiteImageOut

router = APIRouter()


@router.get("", response_model=list[PublicSiteImageOut])
def get_site_images(response: Response, db: Session = Depends(get_db)) -> list[PublicSiteImageOut]:
    """Images des pages choisies par l'administration. Un emplacement absent garde son image par défaut."""
    response.headers["Cache-Control"] = "public, max-age=60"
    return [PublicSiteImageOut.model_validate(image) for image in db.query(SiteImage).all()]
