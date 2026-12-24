async function send(method, path, body, signal) {
  let reply;
  try {
    reply = await fetch(path, {
      method,
      headers: { "Content-Type": "application/json" },
      body: body && JSON.stringify(body),
      signal,
    });
  } catch (error) {
    if (error.name === "AbortError") throw error;
    throw new Error("Could not reach the server. Check your internet and try again.");
  }
  const data = await reply.json().catch(() => ({}));
  if (!reply.ok) throw new Error(data.error || "The server had a problem. Try again in a minute.");
  return data;
}

export const getPlan = (body, signal) => send("POST", "/api/plan", body, signal);
export const getWhatIf = (body, signal) => send("POST", "/api/what-if", body, signal);

export const createSavedPlan = (details) => send("POST", "/api/plans", details);
export const getSavedPlan = (code) => send("GET", `/api/plans/${encodeURIComponent(code)}`);
export const addCheckin = (code, details) => send("POST", `/api/plans/${encodeURIComponent(code)}/checkins`, details);
export const deleteSavedPlan = (code) => send("DELETE", `/api/plans/${encodeURIComponent(code)}`);
export const wakeDatabase = () => send("GET", "/api/wake").catch(() => {}); // only a head start, so ignore errors
