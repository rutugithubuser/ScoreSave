import { useEffect, useRef, useState } from "react";
import { getPlan } from "./api";
import DetailsForm from "./DetailsForm";
import Passbook from "./Passbook";
import MoneyPlan from "./MoneyPlan";
import WhatIf from "./WhatIf";
import PayDates from "./PayDates";
import { shortRupees } from "./format";

// Example person, so the page is useful before anything is typed
const SAMPLE = {
  profile: {
    cards: [
      { name: "Shopping card", limit: 50000, balance: 40000, statement_day: 15 },
      { name: "Travel card", limit: 50000, balance: 10000, statement_day: 28 },
    ],
    missed_payments: 1,
    overdue_amount: 3000,
    recent_applications: 2,
    credit_age_years: 2,
  },
  loan: { amount: 5000000, years: 20 },
};

export default function App() {
  const [details, setDetails] = useState(SAMPLE);
  const [money, setMoney] = useState(10000);
  const [plan, setPlan] = useState(null);
  const [error, setError] = useState("");
  const results = useRef(null);
  const isSample = details === SAMPLE;

  // Ask the API for a new plan whenever the details or the money change
  useEffect(() => {
    const request = new AbortController();
    const timer = setTimeout(() => {
      getPlan({ ...details, money }, request.signal)
        .then((data) => { setPlan(data); setError(""); })
        .catch((e) => e.name !== "AbortError" && setError(e.message));
    }, 200);
    return () => { clearTimeout(timer); request.abort(); };
  }, [details, money]);

  function showPlan(newDetails) {
    setDetails(newDetails);
    results.current?.scrollIntoView({ block: "start" });
  }

  return (
    <>
      <header className="cover">
        <p className="brand">ScoreSave</p>
        <h1>See what your credit score costs you. Then fix it.</h1>
      </header>

      <main>
        <DetailsForm initial={SAMPLE} onSubmit={showPlan} />

        <div className="results" ref={results}>
          {error && <p className="error" role="alert">{error}</p>}
          {!plan && !error && <p className="loading">Working out your plan…</p>}
          {plan && (
            <>
              <section className="answer" aria-live="polite">
                {isSample && <p className="sample">This is an example person. Fill in your details to see your own plan.</p>}
                <Headline plan={plan} loan={details.loan} />
              </section>
              <Passbook plan={plan} />
              <MoneyPlan plan={plan} money={money} onMoney={setMoney} />
              <WhatIf key={JSON.stringify(details)} details={details} plan={plan} />
              <PayDates dates={plan.pay_dates} />
              <p className="fine-print">
                These are estimates, not your real CIBIL score. CIBIL does not publish its formula, and real scores can
                take longer to change. Interest rates are examples based on SBI home loan rates from November 2026;
                rates below a score of 650 are assumed. Nothing you type here is stored.
              </p>
            </>
          )}
        </div>
      </main>
    </>
  );
}

function Headline({ plan, loan }) {
  const { score, cost } = plan;
  if (cost.extra_total === 0) {
    return (
      <>
        <h2>At {score}, you are loan-ready.</h2>
        <p>You should already get close to the best rates, around {cost.best_rate}%. Keep paying on time.</p>
      </>
    );
  }
  return (
    <>
      <h2>
        At {score}, a {shortRupees(loan.amount)} home loan costs you {shortRupees(cost.extra_total)} extra.
      </h2>
      <p>
        That is {cost.rate}% interest instead of {cost.best_rate}% over {loan.years} years, or{" "}
        {shortRupees(cost.emi - cost.best_emi)} more in every EMI.
        {score < 650 && " Many banks may also reject a loan at this score."}
      </p>
    </>
  );
}
