import { rupees, shortDate } from "./format";

export default function PayDates({ dates }) {
  if (dates.length === 0) return null;
  return (
    <section>
      <h2>The right day to pay</h2>
      <p>Card balances are usually reported around the statement date, not the due date. Pay just before it, so a lower balance is reported.</p>
      <ul className="pay-dates">
        {dates.map((d, i) => (
          <li key={i}>
            <strong>{d.card}</strong>
            {d.amount > 0
              ? <span>Pay {rupees(d.amount)} by {shortDate(d.pay_by)} to get down to 30% usage</span>
              : <span>Already under 30% usage, just pay the full bill on time</span>}
          </li>
        ))}
      </ul>
    </section>
  );
}
