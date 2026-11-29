import pytest

from app import password_tool
from app.core.security import hash_password


def test_création_puis_vérification(monkeypatch: pytest.MonkeyPatch, capsys: pytest.CaptureFixture[str]) -> None:
    secret = "mot$de`passe-avec-caracteres-speciaux"  # « $ » et « ` » : modifiés par PowerShell en ligne de commande
    monkeypatch.setattr(password_tool, "getpass", lambda _prompt: secret)
    assert password_tool._create() == 0
    produced = capsys.readouterr().out.strip().splitlines()[-1]

    monkeypatch.setattr("builtins.input", lambda _prompt: f"  {produced}  ")  # espaces copiés par erreur
    assert password_tool._check() == 0


def test_mauvais_mot_de_passe_détecté(monkeypatch: pytest.MonkeyPatch) -> None:
    monkeypatch.setattr("builtins.input", lambda _prompt: hash_password("le-bon-mot-de-passe"))
    monkeypatch.setattr(password_tool, "getpass", lambda _prompt: "un-autre-mot-de-passe")
    assert password_tool._check() == 1


def test_mot_de_passe_trop_court_refusé(monkeypatch: pytest.MonkeyPatch) -> None:
    monkeypatch.setattr(password_tool, "getpass", lambda _prompt: "court")
    assert password_tool._create() == 1
