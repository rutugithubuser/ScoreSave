async function post(path, body, signal) {
  let reply;
  try {
    reply = await fetch(path, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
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

export const getPlan = (body, signal) => post("/api/plan", body, signal);
export const getWhatIf = (body, signal) => post("/api/what-if", body, signal);
