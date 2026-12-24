# ScoreSave

See what your credit score costs you in rupees, and get a simple plan to improve it.

**Live app:** https://scoresave.onrender.com (free hosting, so the first load can take about a minute)

## The problem

People see a credit score as just a number. ScoreSave shows what it means for them: at 655, a ₹50 lakh home loan over 20 years can cost about ₹6.4 lakh more than it would at 750. Then it tells them what to do about it.

## What it does

- **Why is my score this?** Every lost point has a reason and a tip.
- **What should I pay first?** Splits this month's money: overdue payments first, then the most-used card.
- **What if I pay more?** Sliders show the new score and savings.
- **When should I pay my card?** The best day to pay, just before the statement date.
- **Save my plan.** A private link to update the plan each month, and a view-only link to share. No login.

## How the score is estimated

A score runs from 300 to 900, so there are 600 points to share out. The weights are the ones commonly quoted by Indian lenders and finance sites.

| Factor | Share | Rule |
|---|---|---|
| Payment history | 35% = 210 | 60 off per missed payment (max 180), 30 more if overdue now |
| Card usage | 30% = 180 | 2.5 off for every 1% above 30% of the limit |
| Credit history | 15% = 90 | 90 off if under 1 year, 45 off if under 3 years |
| Applications | 10% = 60 | 15 off for each one in the last 6 months |
| Credit mix | 10% = 60 | Not asked, so the best estimate is 840 |

Each on-time month wins back 10 of the missed-payment points. A score of 750 or more counts as loan-ready.

**This is an estimate, not a real CIBIL score.** CIBIL does not publish its formula, and real scores can take longer to change. Interest rates are examples based on SBI home loan rates listed on ambak.com in November 2026. Rates for scores below 650 are assumed.

## Tech

- **Frontend:** React (Vite)
- **Backend:** Flask. All the scoring logic is in `backend/calculations.py`
- **Database:** PostgreSQL, two tables (`backend/schema.sql`)

## Run it

```bash
cd frontend
npm install
npm run build

cd ../backend
pip install -r requirements.txt
python app.py
```

Open http://localhost:5000. Everything except saving works without a database. To save plans, copy `backend/.env.example` to `backend/.env` and add your PostgreSQL address.

Run the tests with `python -m pytest` inside `backend`.

## Next steps

- Real credit reports through a credit bureau API, with the user's consent
- Login and payment reminders
- An AI assistant that explains the plan

Built with AI assistance. I chose the idea, scope and scoring rules, and tested the app.
