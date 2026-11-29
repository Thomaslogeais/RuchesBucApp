"""
Outil de mot de passe (admin ou adhérents), à lancer depuis backend/ :

  python -m app.password_tool            → crée le hash d'un nouveau mot de passe
  python -m app.password_tool --check    → vérifie qu'un mot de passe correspond à un hash

Le mot de passe est saisi de façon masquée (rien ne s'affiche) : il ne passe jamais par une
ligne de commande, où PowerShell pourrait modifier certains caractères comme « $ » ou « ` ».
"""

import sys
from getpass import getpass

from app.core.security import hash_password, verify_password


def _create() -> int:
    password = getpass("Nouveau mot de passe (rien ne s'affiche, c'est normal) : ")
    if len(password) < 12:
        print("Trop court : 12 caractères minimum.")
        return 1
    if getpass("Retapez-le : ") != password:
        print("Les deux saisies sont différentes. Recommencez.")
        return 1
    print("\nHash à copier dans Render (toute la ligne, sans espace avant ni après) :\n")
    print(hash_password(password))
    return 0


def _check() -> int:
    password_hash = input("Collez le hash tel qu'il est dans Render : ").strip()
    password = getpass("Mot de passe à tester (rien ne s'affiche) : ")
    if verify_password(password_hash, password):
        print("OK : ce mot de passe correspond bien à ce hash.")
        return 0
    print("NON : ce mot de passe ne correspond pas à ce hash (ou le hash est mal copié).")
    return 1


if __name__ == "__main__":
    sys.exit(_check() if "--check" in sys.argv else _create())
