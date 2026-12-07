"use client";
import { useState } from "react";

/** Shown only when live booking payments are switched on for this retreat. Server decides price, account and policy. */
export function PayDepositButton({ retreatSlug, departureId, policyText, depositLabel }: { retreatSlug: string; departureId: string; policyText: string; depositLabel?: string }) {
  const [open, setOpen] = useState(false);
  const [email, setEmail] = useState("");
  const [accept, setAccept] = useState(false);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  async function go(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true); setErr("");
    try {
      const r = await fetch("/api/checkout/deposit", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email, acceptPolicy: accept, retreatSlug, departureId }) });
      const j = await r.json();
      if (r.ok && j.url) { window.location.href = j.url; return; }
      setErr(j.error === "invalid_email" ? "Please check your email address." : j.error === "policy_not_accepted" ? "Please accept the cancellation policy to continue." : "We could not start the payment. Please try again or contact the team.");
    } catch { setErr("We could not start the payment. Please try again or contact the team."); }
    setBusy(false);
  }
  if (!open) return <button type="button" className="lp-button" onClick={() => setOpen(true)}>Book now{depositLabel ? `, pay ${depositLabel} deposit` : ""}</button>;
  return (
    <form onSubmit={go} className="lp-pay-form">
      <label>Your email<input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" /></label>
      <details><summary>Cancellation policy</summary><p style={{ whiteSpace: "pre-wrap" }}>{policyText}</p></details>
      <label><input type="checkbox" checked={accept} onChange={(e) => setAccept(e.target.checked)} /> I have read and accept the cancellation policy.</label>
      <p className="lp-fine">You pay a 40% deposit now. The balance is due 30 days before the retreat and we email you a payment link.</p>
      {err && <p role="alert">{err}</p>}
      <button type="submit" className="lp-button" disabled={busy || !accept}>{busy ? "Opening secure payment..." : "Continue to secure payment"}</button>
    </form>
  );
}
