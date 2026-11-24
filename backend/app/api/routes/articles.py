from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.core.errors import ApiError
from app.db.session import get_db
from app.repositories.public_content import get_public_article, list_public_articles
from app.schemas.public import PublicArticleOut, PublicArticleSummaryOut

router = APIRouter()


@router.get("", response_model=list[PublicArticleSummaryOut])
def get_articles(db: Session = Depends(get_db)) -> list[PublicArticleSummaryOut]:
    return [PublicArticleSummaryOut.model_validate(article) for article in list_public_articles(db)]


@router.get("/{article_id}", response_model=PublicArticleOut)
def get_article(article_id: int, db: Session = Depends(get_db)) -> PublicArticleOut:
    article = get_public_article(db, article_id)
    if article is None:
        raise ApiError(404, "not_found", "Cette actualité n'existe pas.")
    return PublicArticleOut.model_validate(article)
