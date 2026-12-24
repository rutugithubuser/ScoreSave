import { useEffect, useRef, useState } from "react";
import { getPlan, getSavedPlan, wakeDatabase } from "./api";
import TopBar from "./TopBar";
import Hero from "./Hero";
import DetailsForm from "./DetailsForm";
import ScoreReasons from "./ScoreReasons";
import MoneyPlan from "./MoneyPlan";
import WhatIf from "./WhatIf";
import PayDates from "./PayDates";
import SavePlan from "./SavePlan";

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

const codeInLink = () => new URLSearchParams(window.location.search).get("plan");

export default function App() {
  const [details, setDetails] = useState(SAMPLE);
  const [money, setMoney] = useState(10000);
  const [plan, setPlan] = useState(null);
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(null); // { code, view_code, can_edit, checkins }
  const [formKey, setFormKey] = useState(0); // changes when a saved plan fills the form
  const [linkError, setLinkError] = useState("");
  const top = useRef(null);
  const viewOnly = saved !== null && !saved.can_edit;

  // If the link has ?plan=..., open that saved plan
  useEffect(() => {
    const code = codeInLink();
    if (!code) return void wakeDatabase();
    getSavedPlan(code)
      .then((data) => { setSaved(data); setDetails(data.checkins[0].details); setFormKey(1); })
      .catch((e) => setLinkError(`${e.message} Showing an example instead.`));
  }, []);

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
    top.current?.scrollIntoView();
  }

  function changeSaved(newSaved) {
    setSaved(newSaved);
    window.history.replaceState(null, "", newSaved ? `?plan=${newSaved.code}` : window.location.pathname);
  }

  return (
    <>
      <TopBar viewOnly={viewOnly} />
      <div ref={top}>
        <Hero plan={plan} loan={details.loan} isSample={details === SAMPLE} />
      </div>
      <main className={viewOnly ? "one-column" : ""}>
        {viewOnly
          ? <p className="view-only">This is a shared plan. You can look, but not change it. <a href="/">Make my own plan</a></p>
          : <DetailsForm key={formKey} initial={details} onSubmit={showPlan} />}

        <div className="results">
          {linkError && <p className="error" role="alert">{linkError}</p>}
          {error && <p className="error" role="alert">{error}</p>}
          {plan && (
            <>
              <ScoreReasons plan={plan} />
              <MoneyPlan plan={plan} money={money} onMoney={setMoney} />
              <WhatIf key={JSON.stringify(details)} details={details} plan={plan} />
              <PayDates dates={plan.pay_dates} />
              <SavePlan details={details} plan={plan} viewOnly={viewOnly} saved={saved} onChange={changeSaved} />
            </>
          )}
        </div>
      </main>
      <footer>
        <p>
          These are estimates, not your real CIBIL score. CIBIL does not publish its formula, and real scores can take
          longer to change. Interest rates are examples based on SBI home loan rates from November 2026; rates below a
          score of 650 are assumed. Nothing is stored unless you save your plan.
        </p>
      </footer>
    </>
  );
}
