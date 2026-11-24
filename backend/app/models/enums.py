import enum


class Visibility(str, enum.Enum):
    """Visibilité d'un contenu. Seul PUBLIC est exposé par l'API publique."""

    PUBLIC = "public"
    MEMBERS = "members"
    DRAFT = "draft"


class EventCategory(str, enum.Enum):
    FORMATION = "formation"
    VISITE = "visite"
    RECOLTE = "recolte"
    SENSIBILISATION = "sensibilisation"
    FORUM = "forum"
    FETE = "fete"
    REPAS = "repas"
    REUNION = "reunion"
    AUTRE = "autre"


class ResourceCategory(str, enum.Enum):
    GUIDES = "guides"
    DOCUMENTATION = "documentation"
    LIVRES = "livres"
    VIDEOS = "videos"
    LIENS = "liens"


class ResourceType(str, enum.Enum):
    PDF = "pdf"
    BOOK = "book"
    VIDEO = "video"
    EXTERNAL_LINK = "external-link"


class GalleryCategory(str, enum.Enum):
    RUCHER = "rucher"
    FORMATION = "formation"
    RECOLTE = "recolte"
    EVENEMENT = "evenement"
    CHANTIER = "chantier"


class PhotoStatus(str, enum.Enum):
    AUTHORIZED = "authorized"
    PENDING = "pending"
