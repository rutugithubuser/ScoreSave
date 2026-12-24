import { useState } from "react";
import { monthFromNow, rupees } from "./format";

export default function MoneyPlan({ plan, money, onMoney }) {
  const [text, setText] = useState(String(money));
  const { steps, left, score, score_after, ready, target_score } = plan;

  function change(value) {
    setText(value);
    if (value !== "" && Number(value) >= 0) onMoney(Number(value));
  }

  return (
    <section>
      <h2>
        <label htmlFor="money">I have this much this month. Where should I put it?</label>
      </h2>
      <div className="money-input">
        <span aria-hidden="true">₹</span>
        <input id="money" type="number" inputMode="numeric" min="0" step="500" value={text} onChange={(e) => change(e.target.value)} />
      </div>

      {steps.length > 0 ? (
        <ol className="steps">
          {steps.map((s, i) => (
            <li key={i}>
              <strong>{rupees(s.pay)} to {s.to}</strong>
              <span>{s.why}</span>
            </li>
          ))}
        </ol>
      ) : (
        <p>{money > 0 ? "You have nothing to pay off right now." : "Enter an amount to see where it helps most."}</p>
      )}
      {left > 0 && steps.length > 0 && <p>{rupees(left)} is left over. Keep it as an emergency fund, so you never miss a payment.</p>}
      {score_after > score && <p>After this, your score could go from {score} to <b className="credit">{score_after}</b>.</p>}

      {score < target_score && (
        ready.months !== null ? (
          <>
            <p className="ready">
              Pay {rupees(money)} every month and you could be loan-ready by {monthFromNow(ready.months)}.
            </p>
            <Timeline scores={ready.timeline} target={target_score} />
          </>
        ) : (
          <p className="ready">With {rupees(money)} a month, reaching {target_score} takes more than 3 years. Try a higher amount.</p>
        )
      )}
    </section>
  );
}

function Timeline({ scores, target }) {
  // Show at most 7 points, always with the first and last month
  const step = Math.ceil((scores.length - 1) / 6);
  const shown = scores.map((score, month) => ({ score, month }))
    .filter(({ month }) => month === scores.length - 1 || (month % step === 0 && scores.length - 1 - month >= step));
  return (
    <ol className="timeline">
      {shown.map(({ score, month }) => (
        <li key={month} className={score >= target ? "done" : ""}>
          <b>{score}</b>
          <span className="bar" style={{ height: `${((score - 300) / 600) * 110}px` }} />
          <span>{month === 0 ? "Now" : `Month ${month}`}</span>
        </li>
      ))}
    </ol>
  );
}
