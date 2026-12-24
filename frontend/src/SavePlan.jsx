import { useState } from "react";
import { addCheckin, createSavedPlan, deleteSavedPlan } from "./api";
import { SectionTitle } from "./Icons";
import { shortRupees } from "./format";

const savedOn = (iso) => new Date(iso).toLocaleString("en-IN", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" });

const signed = (n) => (n > 0 ? `+${n}` : n < 0 ? `−${-n}` : "0");

export default function SavePlan({ details, plan, viewOnly, saved, onChange }) {
  const [busy, setBusy] = useState(""); // "", "save" or "delete"
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const linkTo = (code) => `${window.location.origin}/?plan=${code}`;

  async function run(kind, action, doneMessage) {
    setBusy(kind);
    setError("");
    setMessage("");
    try {
      onChange(await action());
      setMessage(doneMessage);
    } catch (e) {
      setError(e.message);
    }
    setBusy("");
  }

  async function copy(link, name) {
    try {
      await navigator.clipboard.writeText(link);
      setMessage(`${name} copied`);
    } catch {
      setMessage("Select the link and copy it");
    }
  }

  function remove() {
    if (!window.confirm("Delete this saved plan and all its updates? This cannot be undone.")) return;
    run("delete", async () => { await deleteSavedPlan(saved.code); return null; }, "Plan deleted");
  }

  // While saving, show the new row straight away
  const rows = saved?.checkins ?? [];
  const last = rows[0];

  return (
    <section id="save">
      <SectionTitle icon="save">{saved ? "My progress" : "Save my plan"}</SectionTitle>
      {!saved && !busy ? (
        <>
          <p className="lead">Save today's score and come back next month to see how much it improved. No login, name or phone number needed.</p>
          <button className="primary" disabled={!!busy} onClick={() => run("save", () => createSavedPlan(details), "Plan saved")}>
            Save my plan
          </button>
        </>
      ) : (
        <>
          <table className="progress">
            <thead><tr><th scope="col">Saved on</th><th scope="col">Score</th><th scope="col">Change</th><th scope="col">Extra loan cost</th></tr></thead>
            <tbody>
              {busy === "save" && (
                <tr className="saving">
                  <td>Saving…</td><td><b>{plan.score}</b></td><td>{last ? signed(plan.score - last.score) : "First"}</td>
                  <td>{shortRupees(plan.cost.extra_total)}</td>
                </tr>
              )}
              {rows.map((c) => (
                <tr key={c.saved_at}>
                  <td>{savedOn(c.saved_at)}</td>
                  <td><b>{c.score}</b></td>
                  <td className={c.change > 0 ? "credit" : c.change < 0 ? "debit" : ""}>
                    {c.change === null ? "First" : signed(c.change)}
                  </td>
                  <td>{shortRupees(c.extra_cost)}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {saved && !viewOnly && (
            <>
              <p>Changed something in My details? Press Show my plan, then save it here.</p>
              <div className="actions">
                <button className="primary" disabled={!!busy} onClick={() => run("save", () => addCheckin(saved.code, details), "Update saved")}>
                  Save this update
                </button>
                <button className="text-button" disabled={!!busy} onClick={remove}>Delete saved plan</button>
              </div>
              <ShareLink viewLink={linkTo(saved.view_code)} editLink={linkTo(saved.code)} onCopy={copy} />
            </>
          )}
        </>
      )}
      <p role="status" className="credit">{message}</p>
      {error && <p className="error" role="alert">{error}</p>}
    </section>
  );
}

// One link box. The person picks what the link allows.
function ShareLink({ viewLink, editLink, onCopy }) {
  const [canEdit, setCanEdit] = useState(false);
  const link = canEdit ? editLink : viewLink;
  return (
    <div className="share">
      <h3>Get a link to this plan</h3>
      <div className="presets" role="group" aria-label="What the link allows">
        <button type="button" className="secondary" aria-pressed={!canEdit} onClick={() => setCanEdit(false)}>View only</button>
        <button type="button" className="secondary" aria-pressed={canEdit} onClick={() => setCanEdit(true)}>Can edit</button>
      </div>
      <p className="lead">
        {canEdit
          ? "Keep this link for yourself. Anyone who has it can change or delete the plan."
          : "Safe to share. People can see the plan, but cannot change anything."}
      </p>
      <div className="copy-row field">
        <input readOnly value={link} aria-label="Link" onFocus={(e) => e.target.select()} />
        <button type="button" className="primary" onClick={() => onCopy(link, canEdit ? "Edit link" : "View-only link")}>Copy</button>
      </div>
    </div>
  );
}
