import logging

from fastapi import FastAPI, Request
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse
from sqlalchemy.exc import SQLAlchemyError
from starlette.exceptions import HTTPException as StarletteHTTPException

from app.services.email_service import EmailDeliveryError, EmailNotConfiguredError

logger = logging.getLogger("app.errors")


class ApiError(Exception):
    """Erreur métier explicite, convertie en réponse JSON uniforme."""

    def __init__(self, status_code: int, code: str, message: str) -> None:
        super().__init__(message)
        self.status_code = status_code
        self.code = code
        self.message = message


def _payload(code: str, message: str, details: list[dict[str, str]] | None = None) -> dict[str, object]:
    body: dict[str, object] = {"error": {"code": code, "message": message}}
    if details:
        body["error"] = {"code": code, "message": message, "details": details}  # type: ignore[index]
    return body


def register_exception_handlers(app: FastAPI) -> None:
    @app.exception_handler(ApiError)
    async def _api_error(_: Request, exc: ApiError) -> JSONResponse:
        return JSONResponse(status_code=exc.status_code, content=_payload(exc.code, exc.message))

    @app.exception_handler(RequestValidationError)
    async def _validation_error(_: Request, exc: RequestValidationError) -> JSONResponse:
        # Seuls le champ et le type d'erreur sont renvoyés, jamais la valeur saisie
        details = [
            {"field": ".".join(str(part) for part in err.get("loc", [])[1:]), "message": str(err.get("msg", ""))}
            for err in exc.errors()
        ]
        return JSONResponse(
            status_code=422,
            content=_payload("validation_error", "Certaines données sont invalides.", details),
        )

    @app.exception_handler(EmailNotConfiguredError)
    async def _email_not_configured(_: Request, exc: EmailNotConfiguredError) -> JSONResponse:
        logger.warning("Service d'envoi non configuré")
        return JSONResponse(
            status_code=503,
            content=_payload(
                "email_not_configured",
                "Le service d'envoi de messages n'est pas configuré. Votre message n'a pas été envoyé : "
                "écrivez directement à l'association.",
            ),
        )

    @app.exception_handler(EmailDeliveryError)
    async def _email_delivery(_: Request, exc: EmailDeliveryError) -> JSONResponse:
        return JSONResponse(
            status_code=502,
            content=_payload("email_delivery_failed", "Votre message n'a pas pu être envoyé. Réessayez plus tard."),
        )

    @app.exception_handler(SQLAlchemyError)
    async def _database_error(_: Request, exc: SQLAlchemyError) -> JSONResponse:
        # Le détail SQL n'est jamais exposé ; on journalise seulement le type d'erreur
        logger.error("Erreur de base de données (%s)", type(exc).__name__)
        return JSONResponse(status_code=500, content=_payload("internal_error", "Une erreur interne est survenue."))

    @app.exception_handler(StarletteHTTPException)
    async def _http_error(_: Request, exc: StarletteHTTPException) -> JSONResponse:
        codes = {404: "not_found", 405: "method_not_allowed"}
        return JSONResponse(
            status_code=exc.status_code,
            content=_payload(codes.get(exc.status_code, "http_error"), str(exc.detail)),
        )

    @app.exception_handler(Exception)
    async def _unhandled(_: Request, exc: Exception) -> JSONResponse:
        logger.error("Erreur non gérée (%s)", type(exc).__name__)
        return JSONResponse(status_code=500, content=_payload("internal_error", "Une erreur interne est survenue."))
