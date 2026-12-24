import { SectionTitle } from "./Icons";
import { rupees, shortDate } from "./format";

export default function PayDates({ dates }) {
  if (dates.length === 0) return null;
  return (
    <section id="dates">
      <SectionTitle icon="calendar">When should I pay my card?</SectionTitle>
      <p className="lead">Banks usually report what you owe on the statement date, not the due date. Pay just before it, so a smaller amount is reported.</p>
      <ul className="pay-dates">
        {dates.map((d, i) => (
          <li key={i}>
            <strong>{d.card}</strong>
            {d.amount > 0
              ? <span>Pay <b>{rupees(d.amount)}</b> by <b>{shortDate(d.pay_by)}</b>. You will then be using only 30% of your limit.</span>
              : <span>This card is fine. Just pay the full bill on time.</span>}
          </li>
        ))}
      </ul>
    </section>
  );
}
