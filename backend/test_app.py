import pytest

from app import app
from test_calculations import PROFILE

BODY = {"profile": PROFILE, "loan": {"amount": 5000000, "years": 20}, "money": 10000}


@pytest.fixture
def client():
    return app.test_client()


def test_plan(client):
    data = client.post("/api/plan", json=BODY).get_json()
    assert data["score"] == 625
    assert data["score_after"] > data["score"]
    assert data["cost"]["extra_total"] > 0
    assert len(data["pay_dates"]) == 2


def test_what_if(client):
    data = client.post("/api/what-if", json={**BODY, "pay": 0, "months": 0}).get_json()
    assert data["score"] == 625
    better = client.post("/api/what-if", json={**BODY, "pay": 33000, "months": 6}).get_json()
    assert better["score"] >= 750 and better["cost"]["extra_total"] == 0


def test_works_with_no_cards(client):
    profile = {**PROFILE, "cards": []}
    assert client.post("/api/plan", json={**BODY, "profile": profile}).status_code == 200


@pytest.mark.parametrize("change", [
    {"money": -5}, {"money": "abc"}, {"loan": None}, {"profile": []},
    {"profile": {**PROFILE, "cards": [{"name": "X", "limit": 0, "balance": 1, "statement_day": 1}]}},
])
def test_bad_input_gets_a_clear_error(client, change):
    reply = client.post("/api/plan", json={**BODY, **change})
    assert reply.status_code == 400 and reply.get_json()["error"]
