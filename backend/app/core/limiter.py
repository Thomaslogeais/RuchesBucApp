from slowapi import Limiter

from app.core.client_ip import get_client_ip

# Limiteur partagé : clé = adresse IP du visiteur (transmise par le relais Cloudflare). Limites par route.
limiter = Limiter(key_func=get_client_ip)
