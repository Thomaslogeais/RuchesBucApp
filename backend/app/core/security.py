import secrets

from argon2 import PasswordHasher
from argon2.exceptions import InvalidHashError, VerificationError, VerifyMismatchError

# Paramètres Argon2id recommandés (OWASP) : coût mémoire et temps raisonnables
_hasher = PasswordHasher(time_cost=3, memory_cost=65536, parallelism=4)


def hash_password(password: str) -> str:
    """Produit un hash Argon2id. Utilisé par l'outil de génération, jamais par l'API."""
    return _hasher.hash(password)


def verify_password(password_hash: str | None, candidate: str) -> bool:
    """
    Vérifie un mot de passe contre son hash Argon2id.
    Retourne False (jamais d'exception) si le hash est absent ou invalide,
    pour ne jamais révéler la cause exacte d'un échec.
    """
    if not password_hash:
        return False
    try:
        return _hasher.verify(password_hash, candidate)
    except (VerifyMismatchError, VerificationError, InvalidHashError):
        return False


def needs_rehash(password_hash: str) -> bool:
    """Vrai si le hash doit être recalculé (paramètres obsolètes)."""
    try:
        return _hasher.check_needs_rehash(password_hash)
    except InvalidHashError:
        return True


def generate_session_token() -> str:
    """Identifiant de session aléatoire, 256 bits, non devinable."""
    return secrets.token_urlsafe(32)


def generate_csrf_token() -> str:
    return secrets.token_urlsafe(32)


def constant_time_equals(a: str, b: str) -> bool:
    return secrets.compare_digest(a.encode("utf-8"), b.encode("utf-8"))
