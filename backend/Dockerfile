FROM python:3.12-slim

ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1 \
    APP_ENV=production

WORKDIR /srv/app

# Dépendances installées en couche séparée (cache Docker)
COPY requirements.txt ./
RUN pip install --no-cache-dir -r requirements.txt

# Utilisateur non privilégié
RUN useradd --create-home --uid 10001 appuser
COPY --chown=appuser:appuser . .

USER appuser
# Render fournit le port dans $PORT ; 8000 par défaut ailleurs
EXPOSE 8000

# Les fichiers (photos, PDF) sont dans Cloudflare R2 : aucun disque n'est nécessaire.
# L'IP réelle du visiteur est transmise par le relais Cloudflare (X-Client-IP + secret partagé) :
# les en-têtes X-Forwarded-For ne sont pas utilisés (ils seraient falsifiables).
CMD ["sh", "-c", "alembic upgrade head && uvicorn app.main:app --host 0.0.0.0 --port ${PORT:-8000}"]
