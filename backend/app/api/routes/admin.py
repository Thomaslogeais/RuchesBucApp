import hashlib
from datetime import date

from fastapi import APIRouter, Depends, File, Form, Request, Response, UploadFile
from pydantic import BaseModel, ConfigDict, Field
from sqlalchemy.orm import Session

from app.core.client_ip import get_client_ip
from app.core.config import Settings, get_settings
from app.core.errors import ApiError
from app.core.limiter import limiter
from app.db.session import get_db
from app.dependencies.admin import get_current_admin_session, require_admin_csrf
from app.models.content import GalleryAlbum, GalleryImage, Resource
from app.models.enums import GalleryCategory, PhotoStatus, ResourceCategory, ResourceType, Visibility
from app.models.session import MemberSession
from app.services.media_service import store_image, store_private_document
from app.services.member_auth_service import LoginRejectedError, login_admin, logout

router = APIRouter()


class AdminLoginIn(BaseModel):
    model_config = ConfigDict(extra="forbid")
    password: str = Field(min_length=1, max_length=256)


class AdminSessionOut(BaseModel):
    authenticated: bool
    csrf_token: str | None = None


class AlbumIn(BaseModel):
    model_config = ConfigDict(extra="forbid", str_strip_whitespace=True)
    title: str = Field(min_length=1, max_length=200)
    description: str = Field(default="", max_length=2000)
    album_date: date | None = None
    season: str | None = Field(default=None, pattern=r"^\d{4}-\d{4}$")
    category: GalleryCategory
    visibility: Visibility = Visibility.DRAFT


def _client_key(request: Request) -> str:
    host = get_client_ip(request)
    return hashlib.sha256(host.encode("utf-8")).hexdigest()[:64]


@router.post("/admin/login", response_model=AdminSessionOut)
@limiter.limit(lambda: get_settings().login_rate_limit)
def admin_login(
    request: Request,
    payload: AdminLoginIn,
    response: Response,
    db: Session = Depends(get_db),
    settings: Settings = Depends(get_settings),
) -> AdminSessionOut:
    try:
        issued = login_admin(db, settings, payload.password, _client_key(request))
    except LoginRejectedError as exc:
        raise ApiError(401, "login_failed", str(exc)) from exc
    response.set_cookie(
        key=settings.admin_cookie_name,
        value=issued.token,
        httponly=True,
        secure=settings.member_cookie_secure,
        samesite="strict",
        path="/api",
        max_age=settings.admin_session_ttl_hours * 3600,
    )
    return AdminSessionOut(authenticated=True, csrf_token=issued.csrf_token)


@router.post("/admin/logout", response_model=AdminSessionOut)
def admin_logout(
    request: Request,
    response: Response,
    db: Session = Depends(get_db),
    settings: Settings = Depends(get_settings),
) -> AdminSessionOut:
    logout(db, request.cookies.get(settings.admin_cookie_name))
    response.delete_cookie(key=settings.admin_cookie_name, path="/api", httponly=True, samesite="strict")
    return AdminSessionOut(authenticated=False)


@router.get("/admin/session", response_model=AdminSessionOut)
def admin_session(
    response: Response,
    session: MemberSession = Depends(get_current_admin_session),
) -> AdminSessionOut:
    response.headers["Cache-Control"] = "no-store"
    return AdminSessionOut(authenticated=True, csrf_token=session.csrf_token)


@router.post("/admin/albums", status_code=201)
def create_album(
    payload: AlbumIn,
    _session: MemberSession = Depends(require_admin_csrf),
    db: Session = Depends(get_db),
) -> dict[str, object]:
    album = GalleryAlbum(
        title=payload.title,
        description=payload.description,
        album_date=payload.album_date,
        season=payload.season,
        category=payload.category,
        visibility=payload.visibility,
    )
    db.add(album)
    db.commit()
    return {"id": album.id}


@router.post("/admin/resources", status_code=201)
async def create_resource(
    title: str = Form(..., min_length=1, max_length=200),
    category: ResourceCategory = Form(...),
    type: ResourceType = Form(...),
    visibility: Visibility = Form(default=Visibility.DRAFT),
    description: str | None = Form(default=None, max_length=2000),
    file: UploadFile | None = File(default=None),
    _session: MemberSession = Depends(require_admin_csrf),
    db: Session = Depends(get_db),
    settings: Settings = Depends(get_settings),
) -> dict[str, object]:
    """Ajoute une ressource. Un PDF est stocké dans le dossier PRIVÉ, jamais dans public/."""
    stored_name: str | None = None
    if file is not None:
        data = await file.read(settings.upload_max_bytes + 1)
        stored_name = store_private_document(settings, file.filename or "", data)

    resource = Resource(
        title=title,
        description=description,
        category=category,
        type=type,
        visibility=visibility,
        file_path=stored_name,
        is_available=stored_name is not None,
    )
    db.add(resource)
    db.commit()
    return {"id": resource.id, "is_available": resource.is_available}
