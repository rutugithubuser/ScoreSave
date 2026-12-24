from datetime import date

import calculations as c

PROFILE = {
    "cards": [
        {"name": "Card A", "limit": 50000, "balance": 40000, "statement_day": 15},
        {"name": "Card B", "limit": 50000, "balance": 10000, "statement_day": 31},
    ],
    "missed_payments": 1,
    "overdue_amount": 3000,
    "recent_applications": 2,
    "credit_age_years": 2,
}
CLEAN = {"cards": [], "missed_payments": 0, "overdue_amount": 0,
         "recent_applications": 0, "credit_age_years": 5}


def test_score():
    # 840 - 60 missed - 30 overdue - 50 usage (50%) - 30 applications - 45 history
    assert c.estimate_score(PROFILE)["score"] == 625
    assert c.estimate_score(CLEAN)["score"] == 840


def test_worst_case_is_300():
    worst = {"cards": [{"name": "A", "limit": 100, "balance": 110, "statement_day": 1}],
             "missed_payments": 9, "overdue_amount": 1, "recent_applications": 9, "credit_age_years": 0}
    assert c.estimate_score(worst)["score"] == 300


def test_emi_matches_known_value():
    assert round(c.monthly_emi(5000000, 8.5, 20)) == 43391


def test_no_extra_cost_when_loan_ready():
    assert c.loan_cost(780, 5000000, 20)["extra_total"] == 0
    assert c.loan_cost(685, 5000000, 20)["extra_total"] > 0


def test_money_goes_to_overdue_then_most_used_card():
    plan = c.split_money(PROFILE, 10000)
    assert [(s["to"], s["pay"]) for s in plan["steps"]] == [("Overdue payment", 3000), ("Card A", 7000)]
    assert c.estimate_score(plan["after"])["score"] > 625
    assert PROFILE["cards"][0]["balance"] == 40000  # original is not changed


def test_extra_money_is_left_over():
    assert c.split_money(PROFILE, 60000)["left"] == 7000


def test_months_to_ready():
    result = c.months_to_ready(PROFILE, 10000)
    assert result["timeline"][0] == 625 and result["timeline"][-1] >= 750
    assert c.months_to_ready(CLEAN, 0)["months"] == 0


def test_right_day_to_pay():
    a, b = PROFILE["cards"]
    assert c.right_day_to_pay(a, date(2026, 12, 1)) == {"card": "Card A", "pay_by": "2026-12-12", "amount": 25000}
    assert c.right_day_to_pay(a, date(2026, 12, 24))["pay_by"] == "2027-01-12"
    assert c.right_day_to_pay(b, date(2027, 2, 1))["pay_by"] == "2027-02-25"
