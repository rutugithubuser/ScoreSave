import { SectionTitle } from "./Icons";

// What to do about each problem, in plain words
const TIPS = {
  missed: "Pay every bill on time. Each on-time month wins back points.",
  overdue: "Pay this first. It is hurting you right now.",
  usage: "Try to use less than 30% of your card limit.",
  applications: "Do not apply for new loans or cards for 6 months.",
  history: "This gets better with time. Keep your oldest card open.",
};

export default function ScoreReasons({ plan }) {
  return (
    <section id="score">
      <SectionTitle icon="score">Why is my score {plan.score}?</SectionTitle>
      <p className="lead">
        {plan.reasons.length > 0
          ? `Everyone starts at ${plan.start_score}. Each problem takes points away. The biggest one is at the top.`
          : "Nothing is pulling your score down. Keep paying on time."}
      </p>
      <ul className="reasons">
        <li><span>Starting score</span><b>{plan.start_score}</b></li>
        {plan.reasons.map((r) => (
          <li key={r.key}>
            <strong>{r.label}</strong>
            <b className="debit">−{r.points}</b>
            <small>{TIPS[r.key]}</small>
          </li>
        ))}
        <li className="total"><span>My estimated score</span><span>{plan.score}</span></li>
      </ul>
    </section>
  );
}
