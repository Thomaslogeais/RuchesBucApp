import re
from typing import Literal

from pydantic import BaseModel, ConfigDict, Field, field_validator

PHONE_PATTERN = re.compile(r"^\d{10}$")
EMAIL_PATTERN = re.compile(r"^[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+(?:\.[A-Za-z0-9-]+)*\.[A-Za-z]{2,}$")

SubjectValue = Literal["adhesion", "information", "formation", "partenariat", "autre"]


class ContactIn(BaseModel):
    """Message du formulaire de contact. Validé strictement côté serveur."""

    model_config = ConfigDict(str_strip_whitespace=True, extra="forbid")

    last_name: str = Field(min_length=1, max_length=80)
    first_name: str = Field(min_length=1, max_length=80)
    email: str = Field(min_length=3, max_length=254)
    phone: str = Field(default="", max_length=10)
    subject: SubjectValue
    message: str = Field(min_length=10, max_length=2000)
    consent: Literal[True]

    @field_validator("email")
    @classmethod
    def _check_email(cls, value: str) -> str:
        if not EMAIL_PATTERN.fullmatch(value):
            raise ValueError("Adresse e-mail invalide.")
        return value

    @field_validator("phone")
    @classmethod
    def _check_phone(cls, value: str) -> str:
        if value and not PHONE_PATTERN.fullmatch(value):
            raise ValueError("Le numéro doit comporter exactement 10 chiffres.")
        return value


class MembershipIn(BaseModel):
    """Demande d'adhésion : téléphone et adresse obligatoires."""

    model_config = ConfigDict(str_strip_whitespace=True, extra="forbid")

    last_name: str = Field(min_length=1, max_length=80)
    first_name: str = Field(min_length=1, max_length=80)
    address: str = Field(min_length=5, max_length=200)
    email: str = Field(min_length=3, max_length=254)
    phone: str = Field(min_length=10, max_length=10)
    message: str = Field(min_length=10, max_length=2000)
    consent: Literal[True]

    @field_validator("email")
    @classmethod
    def _check_email(cls, value: str) -> str:
        if not EMAIL_PATTERN.fullmatch(value):
            raise ValueError("Adresse e-mail invalide.")
        return value

    @field_validator("phone")
    @classmethod
    def _check_phone(cls, value: str) -> str:
        if not PHONE_PATTERN.fullmatch(value):
            raise ValueError("Le numéro doit comporter exactement 10 chiffres.")
        return value


class ContactAcceptedOut(BaseModel):
    """Réponse uniquement quand le message a réellement été transmis par le service d'envoi."""

    status: Literal["sent"]
