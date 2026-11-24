from slowapi import Limiter
from slowapi.util import get_remote_address

# Limiteur partagé : clé = adresse IP du client. Les limites sont appliquées par route.
limiter = Limiter(key_func=get_remote_address)
