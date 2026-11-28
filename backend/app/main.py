from collections.abc import Awaitable, Callable

from fastapi import FastAPI, Request, Response
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from slowapi import _rate_limit_exceeded_handler
from slowapi.errors import RateLimitExceeded

from app.api.router import api_router
from app.api.routes import media
from app.core.client_ip import has_valid_proxy_secret
from app.core.config import get_settings
from app.core.errors import register_exception_handlers
from app.core.limiter import limiter
from app.core.logging import configure_logging


def create_app() -> FastAPI:
    settings = get_settings()
    configure_logging(settings)

    application = FastAPI(
        title=settings.app_name,
        version=settings.app_version,
        # La documentation interactive n'est exposée qu'hors production
        docs_url="/docs" if settings.app_env != "production" else None,
        redoc_url=None,
        openapi_url="/openapi.json" if settings.app_env != "production" else None,
    )

    # CORS : origines explicites uniquement, méthodes et en-têtes limités
    application.add_middleware(
        CORSMiddleware,
        allow_origins=settings.cors_origin_list,
        # Credentials nécessaires au cookie de session : sûr uniquement parce que
        # allow_origins est une liste explicite (jamais "*", refusé par la configuration)
        allow_credentials=True,
        allow_methods=["GET", "POST", "PATCH", "PUT", "DELETE"],
        allow_headers=["Content-Type", "X-CSRF-Token"],
    )

    application.state.limiter = limiter
    application.add_exception_handler(RateLimitExceeded, _rate_limit_exceeded_handler)
    register_exception_handlers(application)
    application.include_router(api_router, prefix="/api")

    # Images publiées, servies depuis le stockage (dossier local ou bucket R2)
    application.include_router(media.router)

    # Seul le relais Cloudflare (qui connaît le secret) peut joindre l'API en production
    if settings.proxy_shared_secret:

        @application.middleware("http")
        async def _require_proxy_secret(request: Request, call_next: Callable[[Request], Awaitable[Response]]) -> Response:
            if request.url.path == "/api/health" or has_valid_proxy_secret(request):
                return await call_next(request)
            return JSONResponse(status_code=403, content={"error": {"code": "forbidden", "message": "Accès refusé."}})

    return application


app = create_app()
