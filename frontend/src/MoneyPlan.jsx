import { SectionTitle } from "./Icons";
import NumberControl from "./NumberControl";
import { monthFromNow, rupees } from "./format";

export default function MoneyPlan({ plan, money, onMoney }) {
  const { steps, left, score, score_after, ready, target_score } = plan;

  return (
    <section id="pay-first">
      <SectionTitle icon="money">What should I pay first?</SectionTitle>
      <p className="lead">Enter the money you can spare this month. We split it where it helps your score most.</p>
      <NumberControl label="Money I have this month" prefix="₹" value={money} onChange={onMoney} max={10000000} digits={7} step={1000} />
      <div className="presets">
        {[5000, 10000, 25000].map((amount) => (
          <button key={amount} className="secondary" aria-pressed={money === amount} onClick={() => onMoney(amount)}>
            {rupees(amount)}
          </button>
        ))}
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
      {score_after > score && <p className="result">Your score could go from {score} to <b className="credit">{score_after}</b></p>}

      {score < target_score && (
        ready.months !== null ? (
          <>
            <p className="ready">
              Do this every month and you could be loan-ready by {monthFromNow(ready.months)}.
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

// Line chart of the estimated score, month by month
function Timeline({ scores, target }) {
  const last = scores.length - 1;
  const low = Math.min(...scores) - 30;
  const high = Math.max(...scores, target) + 30;
  const x = (month) => 40 + (month / last) * 520;
  const y = (score) => 150 - ((score - low) / (high - low)) * 130;
  // Label at most 6 months, always with the last one
  const every = Math.ceil(last / 5);
  const labelled = (month) => month === last || (month % every === 0 && last - month >= every);

  return (
    <svg className="timeline" viewBox="0 0 600 185" role="img"
      aria-label={`Estimated score by month: ${scores.join(", ")}`}>
      <line x1="0" x2="600" y1={y(target)} y2={y(target)} className="target" />
      <text x="0" y={y(target) - 7} className="target-label">{target} loan-ready</text>
      <polyline points={scores.map((s, m) => `${x(m)},${y(s)}`).join(" ")} />
      {scores.map((score, month) => labelled(month) && (
        <g key={month} className={score >= target ? "done" : ""}>
          <circle cx={x(month)} cy={y(score)} r="6" />
          <text x={x(month)} y={y(score) + 24} textAnchor="middle" className="score">{score}</text>
          <text x={x(month)} y="182" textAnchor="middle">{month === 0 ? "Now" : `Month ${month}`}</text>
        </g>
      ))}
    </svg>
  );
}
