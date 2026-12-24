import { useEffect, useState } from "react";
import { getWhatIf } from "./api";
import { SectionTitle } from "./Icons";
import NumberControl from "./NumberControl";
import { shortRupees } from "./format";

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
    <section id="try">
      <SectionTitle icon="sliders">What if I pay more?</SectionTitle>
      <p className="lead">Change these two numbers and watch your score move. This is only a test, nothing is paid or saved.</p>
      <div className="controls">
        <NumberControl label="I pay off now" prefix="₹" value={pay} onChange={setPay} max={owed} step={1000} slider={owed > 20000 ? 1000 : 100} />
        <NumberControl label="Then I pay on time for" suffix={months === 1 ? "month" : "months"} value={months} onChange={setMonths} max={24} step={1} slider={1} />
      </div>
      {error ? <p className="error" role="alert">{error}</p> : (
        <div className="outcome" aria-live="polite">
          <p><span>New score</span><b className={result.score > plan.score ? "credit" : ""}>{result.score}</b></p>
          <p><span>Extra cost on my loan</span><b>{shortRupees(result.cost.extra_total)}</b></p>
          <p><span>I save</span><b className={saved > 0 ? "credit" : ""}>{shortRupees(saved)}</b></p>
        </div>
      )}
    </section>
  );
}
