import { useEffect, useRef, useState } from "react";
import { SectionTitle } from "./Icons";
import { shortRupees } from "./format";

const NEW_CARD = { name: "", limit: "", balance: "", statement_day: "" };
const CRORE = 10000000;

// Smallest and largest value for each box, and the name used in its error message
const CARD_RULES = {
  limit: ["Card limit", 1000, CRORE, "₹"],
  balance: ["Amount owed", 0, CRORE, "₹"],
  statement_day: ["Statement day", 1, 31, ""],
};
const FORM_RULES = {
  missed_payments: ["Missed payments", 0, 36, ""],
  overdue_amount: ["Overdue amount", 0, CRORE, "₹"],
  recent_applications: ["Applications", 0, 30, ""],
  credit_age_years: ["Years", 0, 60, ""],
  amount: ["Loan amount", 10000, 10 * CRORE, "₹"],
  years: ["Years", 1, 30, ""],
};

function findError(value, [name, min, max, sign]) {
  if (value === "" || value === null) return min > 0 ? "Enter a number." : "Enter a number, or 0 if none.";
  const show = (n) => sign + n.toLocaleString("en-IN");
  if (Number(value) < min) return `${name} must be at least ${show(min)}.`;
  if (Number(value) > max) return `${name} can be at most ${show(max)}.`;
  return "";
}

function findErrors(cards, form) {
  const errors = {};
  const check = (id, value, rule) => { const e = findError(value, rule); if (e) errors[id] = e; };
  cards.forEach((card, i) => Object.entries(CARD_RULES).forEach(([key, rule]) => check(`${key}-${i}`, card[key], rule)));
  Object.entries(FORM_RULES).forEach(([key, rule]) => check(key, form[key], rule));
  return errors;
}

function Field({ id, label, hint, error, value, onChange }) {
  return (
    <label className="field">
      <span>{label}</span>
      <input type="number" inputMode="decimal" step="any" value={value} aria-invalid={!!error} aria-describedby={`${id}-note`}
        onChange={(e) => onChange(e.target.value)} />
      <small id={`${id}-note`} className={error ? "error" : ""}>{error || hint}</small>
    </label>
  );
}

export default function DetailsForm({ initial, onSubmit }) {
  const [cards, setCards] = useState(initial.profile.cards);
  const [form, setForm] = useState({ ...initial.profile, ...initial.loan });
  const [errors, setErrors] = useState({});
  const formRef = useRef(null);

  // After a failed submit, go to the first box with a problem
  useEffect(() => { formRef.current.querySelector('[aria-invalid="true"]')?.focus(); }, [errors]);

  const field = (key) => ({
    id: key, value: form[key], error: errors[key], onChange: (value) => setForm({ ...form, [key]: value }),
  });
  const cardField = (i, key) => ({
    id: `${key}-${i}`, value: cards[i][key], error: errors[`${key}-${i}`], onChange: (value) => setCard(i, key, value),
  });
  const setCard = (index, key, value) =>
    setCards(cards.map((card, i) => (i === index ? { ...card, [key]: value } : card)));

  function submit(event) {
    event.preventDefault();
    const found = findErrors(cards, form);
    setErrors(found);
    if (Object.keys(found).length > 0) return;

    const numbers = (source, rules) => Object.fromEntries(Object.keys(rules).map((key) => [key, Number(source[key])]));
    const { amount, years, ...record } = numbers(form, FORM_RULES);
    onSubmit({
      profile: { cards: cards.map((c) => ({ name: c.name, ...numbers(c, CARD_RULES) })), ...record },
      loan: { amount, years },
    });
  }

  return (
    <form id="details" className="details" ref={formRef} onSubmit={submit} noValidate>
      <div>
        <SectionTitle icon="details">My details</SectionTitle>
        <p className="lead">Change these to your own numbers, then press Show my plan.</p>
      </div>

      {cards.map((card, i) => (
        <fieldset key={i}>
          <legend>Credit card {i + 1}</legend>
          <label className="field wide">
            <span>Card name</span>
            <input value={card.name} maxLength="30" placeholder={`Card ${i + 1}`} onChange={(e) => setCard(i, "name", e.target.value)} />
          </label>
          <Field label="Card limit (₹)" hint="The most you can spend" {...cardField(i, "limit")} />
          <Field label="You owe now (₹)" hint="Unpaid balance today" {...cardField(i, "balance")} />
          <Field label="Statement day" hint="Day your bill is made, 1 to 31" {...cardField(i, "statement_day")} />
          <button type="button" className="text-button" onClick={() => { setErrors({}); setCards(cards.filter((_, n) => n !== i)); }}>
            Remove card
          </button>
        </fieldset>
      ))}
      {cards.length < 5 && (
        <button type="button" className="secondary add-card" onClick={() => setCards([...cards, NEW_CARD])}>+ Add a card</button>
      )}

      <fieldset>
        <legend>My payment record</legend>
        <Field label="Missed payments" hint="How many, in the last 2 years" {...field("missed_payments")} />
        <Field label="Overdue now (₹)" hint="Late and still unpaid. 0 if none" {...field("overdue_amount")} />
        <Field label="Applications" hint="Loans or cards you applied for in the last 6 months" {...field("recent_applications")} />
        <Field label="Years using credit" hint="Since your first card or loan" {...field("credit_age_years")} />
      </fieldset>

      <fieldset>
        <legend>The home loan I want</legend>
        <Field label="Loan amount (₹)" hint={form.amount > 0 && shortRupees(Number(form.amount))} {...field("amount")} />
        <Field label="Years to repay" hint="1 to 30" {...field("years")} />
      </fieldset>

      <button className="primary">Show my plan</button>
      {Object.keys(errors).length > 0 && <p className="error" role="alert">Fix the boxes marked in red, then try again.</p>}
    </form>
  );
}
