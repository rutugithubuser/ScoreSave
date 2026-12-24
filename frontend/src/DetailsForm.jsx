import { useState } from "react";

const NEW_CARD = { name: "", limit: "", balance: "", statement_day: "" };
const toNumber = (v) => (v === "" ? null : Number(v));

function Field({ label, hint, value, onChange, ...rest }) {
  return (
    <label className="field">
      <span>{label}</span>
      <input type="number" inputMode="numeric" min="0" required value={value}
        onChange={(e) => onChange(e.target.value)} {...rest} />
      {hint && <small>{hint}</small>}
    </label>
  );
}

export default function DetailsForm({ initial, onSubmit }) {
  const [cards, setCards] = useState(initial.profile.cards);
  const [form, setForm] = useState({ ...initial.profile, ...initial.loan });

  const set = (key) => (value) => setForm({ ...form, [key]: value });
  const setCard = (index, key) => (value) =>
    setCards(cards.map((card, i) => (i === index ? { ...card, [key]: value } : card)));

  function submit(event) {
    event.preventDefault();
    onSubmit({
      profile: {
        cards: cards.map((c) => ({
          name: c.name, limit: toNumber(c.limit), balance: toNumber(c.balance), statement_day: toNumber(c.statement_day),
        })),
        missed_payments: toNumber(form.missed_payments),
        overdue_amount: toNumber(form.overdue_amount),
        recent_applications: toNumber(form.recent_applications),
        credit_age_years: toNumber(form.credit_age_years),
      },
      loan: { amount: toNumber(form.amount), years: toNumber(form.years) },
    });
  }

  return (
    <form className="details" onSubmit={submit}>
      <h2>Your details</h2>

      {cards.map((card, i) => (
        <fieldset key={i}>
          <legend>Credit card {i + 1}</legend>
          <label className="field wide">
            <span>Card name</span>
            <input value={card.name} maxLength="30" placeholder={`Card ${i + 1}`}
              onChange={(e) => setCard(i, "name")(e.target.value)} />
          </label>
          <Field label="Limit (₹)" min="1000" value={card.limit} onChange={setCard(i, "limit")} />
          <Field label="Balance (₹)" value={card.balance} onChange={setCard(i, "balance")} />
          <Field label="Statement day" min="1" max="31" value={card.statement_day} onChange={setCard(i, "statement_day")} />
          <button type="button" className="text-button" onClick={() => setCards(cards.filter((_, n) => n !== i))}>
            Remove card
          </button>
        </fieldset>
      ))}
      {cards.length < 5 && (
        <button type="button" className="text-button" onClick={() => setCards([...cards, NEW_CARD])}>Add a card</button>
      )}

      <fieldset>
        <legend>Your credit record</legend>
        <Field label="Missed payments" hint="In the last 2 years" max="36" value={form.missed_payments} onChange={set("missed_payments")} />
        <Field label="Overdue now (₹)" hint="0 if nothing is late" value={form.overdue_amount} onChange={set("overdue_amount")} />
        <Field label="Applications" hint="Loans or cards, last 6 months" max="30" value={form.recent_applications} onChange={set("recent_applications")} />
        <Field label="Credit history" hint="Years since your first card or loan" max="60" step="any" value={form.credit_age_years} onChange={set("credit_age_years")} />
      </fieldset>

      <fieldset>
        <legend>The home loan you want</legend>
        <Field label="Amount (₹)" min="10000" value={form.amount} onChange={set("amount")} />
        <Field label="Years" min="1" max="30" value={form.years} onChange={set("years")} />
      </fieldset>

      <button className="primary">Show my plan</button>
    </form>
  );
}
