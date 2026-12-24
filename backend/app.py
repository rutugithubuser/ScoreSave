"""Flask API for ScoreSave. It checks the input, then calls calculations.py."""
from datetime import datetime, timedelta, timezone
from pathlib import Path

import psycopg
from flask import Flask, jsonify, request

import calculations as calc
import db

DIST = Path(__file__).parent.parent / "frontend" / "dist"
INDIA_TIME = timezone(timedelta(hours=5, minutes=30))

app = Flask(__name__, static_folder=str(DIST), static_url_path="")


class BadInput(Exception):
    pass


@app.errorhandler(BadInput)
def handle_bad_input(error):
    return jsonify(error=str(error)), 400


@app.errorhandler(db.NotSetUp)
@app.errorhandler(psycopg.Error)
def handle_database_problem(error):
    app.logger.error("Database problem: %r", error)
    return jsonify(error="Saving is not available right now. Your plan still works without it."), 503


# ---------- Input checks ----------
def number(data, key, label, low, high):
    value = data.get(key)
    if isinstance(value, bool) or not isinstance(value, (int, float)) or not low <= value <= high:
        raise BadInput(f"{label} must be between {low:,} and {high:,}.")
    return value


def read_body():
    body = request.get_json(silent=True)
    if not isinstance(body, dict):
        raise BadInput("Send the details as JSON.")
    return body


def read_profile(body):
    data = body.get("profile")
    if not isinstance(data, dict):
        raise BadInput("Your credit details are missing.")
    raw_cards = data.get("cards")
    if not isinstance(raw_cards, list) or len(raw_cards) > 5 or not all(isinstance(c, dict) for c in raw_cards):
        raise BadInput("Add up to 5 cards.")

    cards = []
    for position, card in enumerate(raw_cards, 1):
        name = str(card.get("name") or "").strip()[:30] or f"Card {position}"
        cards.append({
            "name": name,
            "limit": number(card, "limit", f"{name}: limit", 1000, 10_000_000),
            "balance": number(card, "balance", f"{name}: balance", 0, 10_000_000),
            "statement_day": int(number(card, "statement_day", f"{name}: statement day", 1, 31)),
        })
    return {
        "cards": cards,
        "missed_payments": number(data, "missed_payments", "Missed payments", 0, 36),
        "overdue_amount": number(data, "overdue_amount", "Overdue amount", 0, 10_000_000),
        "recent_applications": number(data, "recent_applications", "Recent applications", 0, 30),
        "credit_age_years": number(data, "credit_age_years", "Credit history", 0, 60),
    }


def read_loan(body):
    data = body.get("loan")
    if not isinstance(data, dict):
        raise BadInput("Your loan goal is missing.")
    return (number(data, "amount", "Loan amount", 10_000, 100_000_000),
            int(number(data, "years", "Loan period in years", 1, 30)))


# ---------- API ----------
@app.post("/api/plan")
def plan():
    """Everything the results page needs, in one reply."""
    body = read_body()
    profile = read_profile(body)
    amount, years = read_loan(body)
    money = number(body, "money", "Money for this month", 0, 10_000_000)

    result = calc.estimate_score(profile)
    split = calc.split_money(profile, money)
    today = datetime.now(INDIA_TIME).date()
    return jsonify(
        start_score=calc.START_SCORE,
        target_score=calc.TARGET_SCORE,
        score=result["score"],
        reasons=result["reasons"],
        cost=calc.loan_cost(result["score"], amount, years),
        steps=split["steps"],
        left=split["left"],
        score_after=calc.estimate_score(split["after"])["score"],
        ready=calc.months_to_ready(profile, money),
        pay_dates=[calc.right_day_to_pay(card, today) for card in profile["cards"]],
    )


@app.post("/api/what-if")
def what_if():
    """New score and cost if the user pays some money and waits some months."""
    body = read_body()
    profile = read_profile(body)
    amount, years = read_loan(body)
    pay = number(body, "pay", "Payment", 0, 10_000_000)
    months = int(number(body, "months", "Months", 0, 24))

    after = calc.split_money(profile, pay)["after"]
    score = calc.estimate_score(after, months)["score"]
    return jsonify(score=score, cost=calc.loan_cost(score, amount, years))


# ---------- Saved plans ----------
def read_checkin(body):
    """The three things we store: score, extra cost and the details typed in."""
    profile = read_profile(body)
    amount, years = read_loan(body)
    score = calc.estimate_score(profile)["score"]
    extra = calc.loan_cost(score, amount, years)["extra_total"]
    return score, extra, {"profile": profile, "loan": {"amount": amount, "years": years}}


def reply_with(plan, status=200):
    if not plan:
        return jsonify(error="This plan link does not work. It may have been deleted."), 404
    return jsonify(plan), status


@app.get("/api/wake")
def wake():
    """Called when the page opens, so the database is ready before the user saves."""
    with db.connect():
        return jsonify(ready=True)


@app.post("/api/plans")
def create_plan():
    return reply_with(db.create_plan(*read_checkin(read_body())), 201)


@app.get("/api/plans/<code>")
def saved_plan(code):
    return reply_with(db.get_plan(code))


@app.post("/api/plans/<code>/checkins")
def update_plan(code):
    return reply_with(db.update_plan(code, *read_checkin(read_body())), 201)


@app.delete("/api/plans/<code>")
def delete_plan(code):
    return reply_with(db.delete_plan(code) and {"deleted": True})


@app.get("/")
def home():
    return app.send_static_file("index.html")


if __name__ == "__main__":
    app.run(debug=True, port=5000)
