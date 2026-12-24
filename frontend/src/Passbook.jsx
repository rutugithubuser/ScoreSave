// The score shown like a bank passbook: start with 840, then each problem is a debit.
export default function Passbook({ plan }) {
  let balance = plan.start_score;
  return (
    <section>
      <h2>Your score passbook</h2>
      <table className="passbook">
        <thead>
          <tr><th scope="col">Reason</th><th scope="col">Points</th><th scope="col">Score</th></tr>
        </thead>
        <tbody>
          <tr><td>Best score in this estimate</td><td></td><td>{balance}</td></tr>
          {plan.reasons.map((r) => {
            balance = Math.max(balance - r.points, 300);
            return (
              <tr key={r.key}><td>{r.label}</td><td className="debit">−{r.points}</td><td>{balance}</td></tr>
            );
          })}
        </tbody>
        <tfoot>
          <tr><th scope="row" colSpan="2">Your estimated score</th><td>{plan.score}</td></tr>
        </tfoot>
      </table>
    </section>
  );
}
