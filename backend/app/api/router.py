from fastapi import APIRouter

from app.api.routes import albums, articles, auth_member, contact, events, health, member_content, resources

api_router = APIRouter()
api_router.include_router(health.router)
api_router.include_router(auth_member.router, prefix="/auth", tags=["espace adhérents"])
api_router.include_router(member_content.router, prefix="/private", tags=["espace adhérents"])
api_router.include_router(events.router, prefix="/events", tags=["événements"])
api_router.include_router(articles.router, prefix="/articles", tags=["actualités"])
api_router.include_router(resources.router, prefix="/resources", tags=["ressources"])
api_router.include_router(albums.router, prefix="/albums", tags=["galerie"])
api_router.include_router(contact.router, prefix="/contact", tags=["contact"])
