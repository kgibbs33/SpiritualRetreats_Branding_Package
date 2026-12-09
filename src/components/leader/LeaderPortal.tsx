"use client";
import { useEffect, useState } from "react";

type D = Record<string, string | boolean>;
const FIELDS: [string, string, boolean][] = [
  ["title", "Retreat title", false],
  ["location", "Location", false],
  ["country", "Country", false],
  ["dates", "Dates", false],
  ["price", "Price (what guests pay, and in which currency)", false],
  ["description", "Description", true],
  ["included", "What is included (one per line)", true],
  ["excluded", "What is not included (one per line)", true],
  ["programme", "Daily programme", true],
  ["soldElsewhere", "Where else is this retreat sold? (the price must match)", false],
  ["leaderBio", "About you: your biography and personal approach", true],
  ["leaderExperience", "Your experience and qualifications", true],
  ["venueName", "Venue name", false],
  ["venueDescription", "The venue and its surroundings", true],
  ["accommodation", "Accommodation (room types and what guests can expect)", true],
  ["suitability", "Is this retreat right for me? Who it suits and any requirements", true],
  ["practicalInfo", "Practical information (travel, arrival, what to bring)", true],
  ["faq", "Common questions and your answers (write the question on the first line and the answer under it, with a blank line between questions)", true],
  ["plantMedicine", "Plant medicine or similar: details, if any", false],
];

export function LeaderPortal() {
  const [token, setToken] = useState("");
  const [name, setName] = useState("");
  const [status, setStatus] = useState("");
  const [details, setDetails] = useState<D>({});
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const [confirm, setConfirm] = useState(false);

  useEffect(() => {
    const t = location.hash.slice(1) || sessionStorage.getItem("lp-leader-token") || "";
    history.replaceState(null, "", location.pathname);
    if (!t) { setErr("Open the private link from your email."); return; }
    sessionStorage.setItem("lp-leader-token", t);
    setToken(t);
    fetch("/api/leader/listing", { headers: { Authorization: "Bearer " + t } })
      .then(async (r) => { const j = await r.json(); if (!r.ok) throw new Error(j.error); return j; })
      .then((j) => { setName(j.name); setStatus(j.submittedAt ? "submitted" : j.status); setDetails(j.details); })
      .catch((e) => setErr(e.message || "Could not load."));
  }, []);

  const call = async (path: string, method: string, body: unknown) => {
    setBusy(true); setErr(""); setMsg("");
    try {
      const r = await fetch(path, { method, headers: { Authorization: "Bearer " + token, "Content-Type": "application/json" }, body: JSON.stringify(body) });
      const j = await r.json();
      if (!r.ok) throw new Error(j.error || "Something went wrong.");
      setMsg(j.message || "Done."); return true;
    } catch (e) { setErr((e as Error).message); return false; } finally { setBusy(false); }
  };

  const editable = status === "registration_approved";
  return (
    <main className="operator-page"><div className="operator-wrap">
      <p className="operator-kicker">LIGHT PATH RETREATS · LEADER ACCOUNT</p>
      <h1>{name ? `Welcome, ${name}.` : "Your retreat listing"}</h1>
      <p className="operator-lede">Add the full details of your retreat. Saving does not publish anything. When you submit, the team does a final review (our target is 5 working days). Only approved listings with an active membership go live.</p>
      {err && <p role="alert" className="operator-error">{err}</p>}
      {msg && <p role="status" className="operator-success">{msg}</p>}
      {status && !editable && <p role="status">{status === "submitted" || status === "listing_submitted" ? "Your listing is with the team for final review. You will get an email when there is news." : `Current status: ${status.replace(/_/g, " ")}.`}</p>}
      {editable && (
        <form onSubmit={(e) => e.preventDefault()} className="operator-panel">
          <p className="operator-note"><strong>Your professional space.</strong>Take your time. Save a draft whenever you like, nothing is published until our team approves it. Photographs of you and your venue are added in a later step; you do not need them now.</p>
          {FIELDS.map(([k, label, multi]) => (
            <label key={k}>
              <span>{label}</span>
              {multi
                ? <textarea rows={5} value={String(details[k] ?? "")} onChange={(e) => setDetails({ ...details, [k]: e.target.value })} style={{ width: "100%" }} />
                : <input value={String(details[k] ?? "")} onChange={(e) => setDetails({ ...details, [k]: e.target.value })} style={{ width: "100%" }} />}
            </label>
          ))}
          <label style={{ display: "block", margin: "14px 0" }}>
            <input type="checkbox" checked={Boolean(details.fullPaymentOnly)} onChange={(e) => setDetails({ ...details, fullPaymentOnly: e.target.checked })} /> {" "}Guests pay in full up front (no deposit)
          </label>
          <label style={{ display: "block", margin: "14px 0" }}>
            <input type="checkbox" checked={confirm} onChange={(e) => setConfirm(e.target.checked)} /> {" "}I confirm this information is accurate and I have the right to offer this retreat.
          </label>
          <button type="button" disabled={busy} onClick={() => call("/api/leader/listing", "PUT", { details })}>Save draft</button>{" "}
          <button type="button" disabled={busy || !confirm} onClick={async () => { if (await call("/api/leader/submit", "POST", { details, confirm: true })) setStatus("submitted"); }}>Submit for final review</button>
        </form>
      )}
    </div></main>
  );
}
