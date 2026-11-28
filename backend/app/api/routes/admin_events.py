from datetime import date, datetime, time, timezone

from fastapi import APIRouter, Depends
from pydantic import BaseModel, ConfigDict, Field, model_validator
from sqlalchemy.orm import Session

from app.core.errors import ApiError
from app.db.session import get_db
from app.dependencies.admin import get_current_admin_session, require_admin_csrf
from app.models.content import Event
from app.models.enums import EventCategory, Visibility
from app.models.session import MemberSession

router = APIRouter()


def _as_datetime(day: date) -> datetime:
    """Le site n'affiche que le jour : la date est stockée à minuit UTC."""
    return datetime.combine(day, time.min, tzinfo=timezone.utc)


class EventIn(BaseModel):
    """Création d'un événement. Les dates sont des jours (AAAA-MM-JJ)."""

    model_config = ConfigDict(extra="forbid", str_strip_whitespace=True)
    title: str = Field(min_length=1, max_length=200)
    description: str = Field(default="", max_length=5000)
    start_date: date
    end_date: date | None = None
    location: str | None = Field(default=None, max_length=200)
    category: EventCategory
    visibility: Visibility = Visibility.PUBLIC

    @model_validator(mode="after")
    def _check_dates(self) -> "EventIn":
        if self.end_date is not None and self.end_date < self.start_date:
            raise ValueError("La date de fin doit être après la date de début.")
        return self


class EventPatch(BaseModel):
    """Modification partielle. end_date: null retire la date de fin."""

    model_config = ConfigDict(extra="forbid", str_strip_whitespace=True)
    title: str | None = Field(default=None, min_length=1, max_length=200)
    description: str | None = Field(default=None, max_length=5000)
    start_date: date | None = None
    end_date: date | None = None
    location: str | None = Field(default=None, max_length=200)
    category: EventCategory | None = None
    visibility: Visibility | None = None


def _event_out(event: Event) -> dict[str, object]:
    return {
        "id": event.id,
        "title": event.title,
        "description": event.description,
        "start_date": event.start_date.date().isoformat(),
        "end_date": event.end_date.date().isoformat() if event.end_date else None,
        "location": event.location,
        "category": event.category.value,
        "visibility": event.visibility.value,
    }


@router.get("/admin/events")
def admin_events(
    _session: MemberSession = Depends(get_current_admin_session),
    db: Session = Depends(get_db),
) -> list[dict[str, object]]:
    """Tous les événements, y compris brouillons, du plus récent au plus ancien."""
    return [_event_out(e) for e in db.query(Event).order_by(Event.start_date.desc()).all()]


@router.post("/admin/events", status_code=201)
def create_event(
    payload: EventIn,
    _session: MemberSession = Depends(require_admin_csrf),
    db: Session = Depends(get_db),
) -> dict[str, object]:
    event = Event(
        title=payload.title,
        description=payload.description,
        start_date=_as_datetime(payload.start_date),
        end_date=_as_datetime(payload.end_date) if payload.end_date else None,
        location=payload.location or None,
        category=payload.category,
        visibility=payload.visibility,
    )
    db.add(event)
    db.commit()
    return _event_out(event)


@router.patch("/admin/events/{event_id}")
def update_event(
    event_id: int,
    payload: EventPatch,
    _session: MemberSession = Depends(require_admin_csrf),
    db: Session = Depends(get_db),
) -> dict[str, object]:
    event = db.get(Event, event_id)
    if event is None:
        raise ApiError(404, "not_found", "Événement introuvable.")
    changes = payload.model_dump(exclude_unset=True)
    for field in ("start_date", "end_date"):
        if field in changes and changes[field] is not None:
            changes[field] = _as_datetime(changes[field])
    if "start_date" in changes and changes["start_date"] is None:
        raise ApiError(422, "validation_error", "La date de début est obligatoire.")
    if "location" in changes and not changes["location"]:
        changes["location"] = None
    for field, value in changes.items():
        setattr(event, field, value)
    start = event.start_date.replace(tzinfo=None)
    if event.end_date is not None and event.end_date.replace(tzinfo=None) < start:
        db.rollback()
        raise ApiError(422, "validation_error", "La date de fin doit être après la date de début.")
    db.commit()
    return _event_out(event)


@router.delete("/admin/events/{event_id}", status_code=204)
def delete_event(
    event_id: int,
    _session: MemberSession = Depends(require_admin_csrf),
    db: Session = Depends(get_db),
) -> None:
    event = db.get(Event, event_id)
    if event is None:
        raise ApiError(404, "not_found", "Événement introuvable.")
    db.delete(event)
    db.commit()
