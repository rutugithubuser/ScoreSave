"""
ScoreSave calculations. All the main logic of the app is in this file.

The real CIBIL formula is not public. These are simple rules based on the
factors known to affect a score, so every result here is an ESTIMATE.
"""
import calendar
from datetime import date, timedelta

# A score runs from 300 to 900, so there are 600 points to share out.
# We share them using the approximate weights many Indian lenders publish:
#   payment history 35% = 210   card usage 30% = 180   credit history 15% = 90
#   applications 10% = 60       credit mix 10% = 60
# We don't ask about credit mix, so we never award its 60 points: 900 - 60 = 840.
START_SCORE = 840
MIN_SCORE, MAX_SCORE = 300, 900
SAFE_USAGE = 30      # using more than 30% of the card limit hurts the score
TARGET_SCORE = 750   # the score we call "loan-ready"

# (minimum score, example yearly home loan rate %)
# 650 and above: lowest salaried SBI rate per slab, from ambak.com (Nov 2026).
# Below 650: our own assumption, as many banks may reject the loan.
RATE_TABLE = [(750, 7.6), (700, 7.9), (650, 8.45), (600, 9.5), (300, 10.5)]


def card_usage(cards):
    """Total balance as a % of total limit."""
    limit = sum(c["limit"] for c in cards)
    balance = sum(c["balance"] for c in cards)
    return round(balance / limit * 100, 1) if limit else 0


# ---------- 1. Score estimate ----------
def estimate_score(profile, on_time_months=0):
    """Start at 840 and subtract points for each problem.

    on_time_months: how many months from now, if every payment is on time.
    """
    usage = card_usage(profile["cards"])
    age_years = profile["credit_age_years"] + on_time_months / 12

    # Payment history (210): 60 per missed payment, max 180.
    # Each on-time month wins back 10. Anything overdue right now costs 30 more.
    missed = min(profile["missed_payments"] * 60, 180)
    missed = max(missed - 10 * on_time_months, 0)
    overdue = 30 if profile["overdue_amount"] > 0 else 0

    # Card usage (180): 2.5 points for every 1% above 30%
    high_usage = min(round(max(usage - SAFE_USAGE, 0) * 2.5), 180)

    # Applications (60): 15 for each one in the last 6 months
    applications = min(profile["recent_applications"] * 15, 60)
    if on_time_months >= 6:
        applications = 0

    # Credit history (90): new borrowers have less history to judge
    history = 90 if age_years < 1 else 45 if age_years < 3 else 0

    reasons = [
        {"key": "missed", "label": "Missed payments", "points": missed},
        {"key": "overdue", "label": "Payment overdue right now", "points": overdue},
        {"key": "usage", "label": f"Using {usage:g}% of your card limit", "points": high_usage},
        {"key": "applications", "label": "Recent loan or card applications", "points": applications},
        {"key": "history", "label": "Short credit history", "points": history},
    ]
    reasons = sorted((r for r in reasons if r["points"] > 0), key=lambda r: -r["points"])
    score = START_SCORE - sum(r["points"] for r in reasons)
    return {"score": max(MIN_SCORE, min(MAX_SCORE, score)), "reasons": reasons}


# ---------- 2. Cost in rupees ----------
def rate_for(score):
    return next(rate for minimum, rate in RATE_TABLE if score >= minimum)


def monthly_emi(amount, yearly_rate, years):
    """Standard EMI formula: P * r * (1+r)^n / ((1+r)^n - 1)"""
    r = yearly_rate / 12 / 100
    n = years * 12
    growth = (1 + r) ** n
    return amount * r * growth / (growth - 1)


def loan_cost(score, amount, years):
    """How much more this score costs, compared with a loan-ready score."""
    rate, best_rate = rate_for(score), rate_for(TARGET_SCORE)
    emi, best_emi = monthly_emi(amount, rate, years), monthly_emi(amount, best_rate, years)
    return {
        "rate": rate, "best_rate": best_rate,
        "emi": round(emi), "best_emi": round(best_emi),
        "extra_total": round((emi - best_emi) * years * 12),
    }


# ---------- 3. "I have Rs 10,000. Where should I put it?" ----------
def split_money(profile, money):
    """Overdue first, then the most-used card down to 30%, then other balances.

    Returns the steps, any money left, and the profile after paying.
    """
    cards = [dict(c) for c in profile["cards"]]
    overdue = profile["overdue_amount"]
    steps = []

    pay = min(money, overdue)
    if pay > 0:
        overdue -= pay
        money -= pay
        steps.append({"pay": round(pay), "to": "Overdue payment",
                      "why": "Late payments hurt a score the most, so clear this first."})

    by_usage = sorted(cards, key=lambda c: -c["balance"] / c["limit"])
    reasons = [(SAFE_USAGE, "Brings this card closer to 30% usage."),
               (0, "Clears more of the balance, so you pay less card interest.")]
    for target, why in reasons:
        for card in by_usage:
            pay = min(money, card["balance"] - card["limit"] * target / 100)
            if pay >= 1:
                card["balance"] -= pay
                money -= pay
                steps.append({"pay": round(pay), "to": card["name"], "why": why})

    after = {**profile, "cards": cards, "overdue_amount": overdue}
    return {"steps": steps, "left": round(money), "after": after}


def months_to_ready(profile, monthly_money, limit=36):
    """Repeat the plan every month until the score reaches 750."""
    timeline = [estimate_score(profile)["score"]]
    while timeline[-1] < TARGET_SCORE and len(timeline) <= limit:
        profile = split_money(profile, monthly_money)["after"]
        timeline.append(estimate_score(profile, len(timeline))["score"])
    ready = timeline[-1] >= TARGET_SCORE
    return {"months": len(timeline) - 1 if ready else None, "timeline": timeline}


# ---------- 4. Right Day to Pay ----------
def right_day_to_pay(card, today=None):
    """Pay 3 days before the statement, so a lower balance gets reported."""
    today = today or date.today()

    def pay_date(year, month):
        last_day = calendar.monthrange(year, month)[1]
        return date(year, month, min(card["statement_day"], last_day)) - timedelta(days=3)

    pay_by = pay_date(today.year, today.month)
    if pay_by < today:  # already passed, so use next month
        next_month = date(today.year, today.month, 28) + timedelta(days=4)
        pay_by = pay_date(next_month.year, next_month.month)
    amount = max(card["balance"] - card["limit"] * SAFE_USAGE / 100, 0)
    return {"card": card["name"], "pay_by": pay_by.isoformat(), "amount": round(amount)}
