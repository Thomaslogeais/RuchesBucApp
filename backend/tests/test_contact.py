from fastapi.testclient import TestClient

from app.core.config import get_settings
from app.core.limiter import limiter

VALID_CONTACT = {
    "last_name": "Dupont",
    "first_name": "Jeanne",
    "email": "jeanne@exemple.fr",
    "phone": "0612345678",
    "subject": "information",
    "message": "Bonjour, je souhaiterais en savoir plus.",
    "consent": True,
}


def test_contact_sans_configuration_renvoie_503_et_jamais_de_succès(client: TestClient) -> None:
    response = client.post("/api/contact", json=VALID_CONTACT)

    assert response.status_code == 503
    body = response.json()
    assert body["error"]["code"] == "email_not_configured"
    assert "status" not in body


def test_contact_refuse_un_téléphone_avec_des_lettres(client: TestClient) -> None:
    response = client.post("/api/contact", json={**VALID_CONTACT, "phone": "06abc34567"})
    assert response.status_code == 422
    assert response.json()["error"]["code"] == "validation_error"


def test_contact_refuse_un_téléphone_avec_des_espaces(client: TestClient) -> None:
    response = client.post("/api/contact", json={**VALID_CONTACT, "phone": "06 12 34 56 78"})
    assert response.status_code == 422


def test_contact_refuse_un_e_mail_invalide(client: TestClient) -> None:
    response = client.post("/api/contact", json={**VALID_CONTACT, "email": "jeanne@domaine"})
    assert response.status_code == 422


def test_contact_refuse_l_absence_de_consentement(client: TestClient) -> None:
    response = client.post("/api/contact", json={**VALID_CONTACT, "consent": False})
    assert response.status_code == 422


def test_contact_refuse_un_champ_inconnu(client: TestClient) -> None:
    response = client.post("/api/contact", json={**VALID_CONTACT, "champ_inattendu": "x"})
    assert response.status_code == 422


def test_erreur_de_validation_ne_renvoie_jamais_la_valeur_saisie(client: TestClient) -> None:
    response = client.post("/api/contact", json={**VALID_CONTACT, "phone": "06secret"})
    assert "06secret" not in response.text



