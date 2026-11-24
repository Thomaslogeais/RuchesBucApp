from fastapi import APIRouter, Depends
from sqlalchemy import text
from sqlalchemy.orm import Session

from app.core.config import get_settings
from app.db.session import get_db

router = APIRouter(tags=["santé"])


@router.get("/health")
def health(db: Session = Depends(get_db)) -> dict[str, str]:
    """Vérifie que l'application répond et que la base de données est joignable."""
    settings = get_settings()
    db.execute(text("SELECT 1"))
    return {"status": "ok", "environment": settings.app_env, "version": settings.app_version}
