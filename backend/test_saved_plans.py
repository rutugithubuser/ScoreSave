import os

import pytest

import db  # loads .env
from app import app
from test_app import BODY
from test_calculations import PROFILE

needs_database = pytest.mark.skipif(not os.environ.get("DATABASE_URL"), reason="DATABASE_URL is not set")
client = app.test_client()


@needs_database
def test_save_update_and_delete():
    saved = client.post("/api/plans", json=BODY).get_json()
    link = f"/api/plans/{saved['code']}"
    try:
        assert saved["checkins"][0]["score"] == 625
        assert saved["checkins"][0]["change"] is None

        better = {**BODY, "profile": {**PROFILE, "overdue_amount": 0}}
        rows = client.post(f"{link}/checkins", json=better).get_json()["checkins"]
        assert [(r["score"], r["change"]) for r in rows] == [(655, 30), (625, None)]
        assert client.get(link).get_json()["checkins"][0]["details"]["profile"]["overdue_amount"] == 0

        # The view-only link can look, but not change or delete
        view = f"/api/plans/{saved['view_code']}"
        shared = client.get(view).get_json()
        assert saved["can_edit"] and not shared["can_edit"]
        assert saved["code"] not in str(shared)
        assert client.post(f"{view}/checkins", json=BODY).status_code == 404
        assert client.delete(view).status_code == 404
    finally:
        assert client.delete(link).status_code == 200
    assert client.get(link).status_code == 404


@needs_database
def test_wrong_link():
    assert client.get("/api/plans/wrong").status_code == 404
    assert client.post("/api/plans/wrong/checkins", json=BODY).status_code == 404


def test_clear_message_without_a_database(monkeypatch):
    monkeypatch.delenv("DATABASE_URL", raising=False)
    reply = client.post("/api/plans", json=BODY)
    assert reply.status_code == 503 and "Saving" in reply.get_json()["error"]
