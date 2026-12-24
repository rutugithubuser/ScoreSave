import { shortRupees } from "./format";

const position = (score) => `${((score - 300) / 600) * 100}%`;

// The answer comes first: what this score costs, and how far it is from loan-ready.
export default function Hero({ plan, loan, isSample }) {
  return (
    <div className="hero">
      <div className="hero-inner">
        <p className="tagline">See what your credit score costs you, and get a simple plan to improve it.</p>
        {!plan ? (
          <h1>See what your credit score costs you</h1>
        ) : (
          <>
            <div aria-live="polite">
              <Answer plan={plan} loan={loan} />
            </div>
            <div className="scale" role="img"
              aria-label={`Score ${plan.score} on a scale of 300 to 900. Loan-ready starts at ${plan.target_score}.`}>
              <div className="track">
                <span className="ready-zone" style={{ left: position(plan.target_score) }} />
                <span className="marker" style={{ left: position(plan.score) }}><b style={{ transform: `translateX(-${position(plan.score)})` }}>Your score: {plan.score}</b></span>
              </div>
              <div className="scale-labels">
                <span>300 lowest</span>
                <span style={{ left: position(plan.target_score) }}>{plan.target_score}+ loan-ready</span>
              </div>
            </div>
            {isSample && <p className="sample">You are seeing an example person. <a href="#details">Enter my own details</a></p>}
          </>
        )}
      </div>
    </div>
  );
}

function Answer({ plan: { score, cost }, loan }) {
  if (cost.extra_total === 0) {
    return (
      <>
        <h1>At {score}, you are loan-ready</h1>
        <p>You should already get close to the best rates, around {cost.best_rate}%. Keep paying on time.</p>
      </>
    );
  }
  return (
    <>
      <h1>
        At {score}, a {shortRupees(loan.amount)} home loan costs you {shortRupees(cost.extra_total)} extra
      </h1>
      <p>
        That is {cost.rate}% interest instead of {cost.best_rate}% over {loan.years} years, or{" "}
        {shortRupees(cost.emi - cost.best_emi)} more in every monthly payment (EMI).
        {score < 650 && " Many banks may also reject a loan at this score."}
      </p>
    </>
  );
}
