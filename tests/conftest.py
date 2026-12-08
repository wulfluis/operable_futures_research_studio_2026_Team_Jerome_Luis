"""Every test keeps away from the app's real folders: the test inbox (read by a background thread)."""

import pytest


@pytest.fixture(autouse=True)
def _private_app_folders(tmp_path, monkeypatch):
    monkeypatch.setenv("SECOND_LOOK_INBOX", str(tmp_path / "inbox"))
    monkeypatch.setenv("SECOND_LOOK_NO_SEISMIC", "1")  # D215: no USGS requests in the tests
    monkeypatch.setenv("SECOND_LOOK_NO_SAM", "1")  # D173: never SAM 3.1 in the tests (3.3 GB, minutes per photo)
