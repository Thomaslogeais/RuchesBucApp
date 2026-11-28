import hmac

from starlette.requests import Request

from app.core.config import get_settings

PROXY_SECRET_HEADER = "x-proxy-secret"
CLIENT_IP_HEADER = "x-client-ip"


def has_valid_proxy_secret(request: Request) -> bool:
    secret = get_settings().proxy_shared_secret
    provided = request.headers.get(PROXY_SECRET_HEADER, "")
    return bool(secret) and hmac.compare_digest(provided.encode("utf-8"), (secret or "").encode("utf-8"))


def get_client_ip(request: Request) -> str:
    """
    Adresse IP du visiteur, pour la limitation des tentatives de connexion.
    Derrière le relais Cloudflare, l'IP réelle est transmise dans X-Client-IP, et n'est crue
    QUE si la requête porte le secret partagé (sinon n'importe qui pourrait la falsifier).
    """
    if has_valid_proxy_secret(request):
        forwarded = request.headers.get(CLIENT_IP_HEADER, "").strip()
        if forwarded:
            return forwarded[:64]
    return request.client.host if request.client else "unknown"
