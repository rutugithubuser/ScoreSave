import { useEffect, useState } from "react";
import { getWhatIf } from "./api";
import { rupees, shortRupees } from "./format";

export default function WhatIf({ details, plan }) {
  const owed = details.profile.overdue_amount + details.profile.cards.reduce((sum, c) => sum + c.balance, 0);
  const [pay, setPay] = useState(0);
  const [months, setMonths] = useState(0);
  const [result, setResult] = useState({ score: plan.score, cost: plan.cost });
  const [error, setError] = useState("");

  useEffect(() => {
    const request = new AbortController();
    const timer = setTimeout(() => {
      getWhatIf({ ...details, pay, months }, request.signal)
        .then((data) => { setResult(data); setError(""); })
        .catch((e) => e.name !== "AbortError" && setError(e.message));
    }, 80);
    return () => { clearTimeout(timer); request.abort(); };
  }, [details, pay, months]);

  const saved = plan.cost.extra_total - result.cost.extra_total;
  return (
    <section>
      <h2>What if you did more?</h2>
      <label className="slider">
        <span>Pay off now <b>{rupees(pay)}</b></span>
        <input type="range" min="0" max={owed} step={owed > 20000 ? 1000 : 100} value={pay} disabled={owed === 0}
          aria-valuetext={rupees(pay)} onChange={(e) => setPay(Number(e.target.value))} />
      </label>
      <label className="slider">
        <span>Pay on time for <b>{months} {months === 1 ? "month" : "months"}</b></span>
        <input type="range" min="0" max="24" value={months}
          aria-valuetext={`${months} months`} onChange={(e) => setMonths(Number(e.target.value))} />
      </label>
      {error ? <p className="error" role="alert">{error}</p> : (
        <div className="outcome" aria-live="polite">
          <p><span>Score</span><b className={result.score > plan.score ? "credit" : ""}>{result.score}</b></p>
          <p><span>Extra loan cost</span><b>{shortRupees(result.cost.extra_total)}</b></p>
          <p><span>You save</span><b className={saved > 0 ? "credit" : ""}>{shortRupees(saved)}</b></p>
        </div>
      )}
    </section>
  );
}
