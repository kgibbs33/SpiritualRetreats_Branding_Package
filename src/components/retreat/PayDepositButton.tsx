"use client";
import { useEffect, useState } from "react";

type Sched = { kind: string; nonRefundable?: boolean; currency: string; payments: { seq: number; amountCents: number; dueAt: string }[] };

/** Shown only when live booking payments are switched on for this retreat. Server decides price, account and policy. */
export function PayDepositButton({ retreatSlug, departureId, policyText, depositLabel }: { retreatSlug: string; departureId: string; policyText: string; depositLabel?: string }) {
  const [open, setOpen] = useState(false);
  const [email, setEmail] = useState("");
  const [accept, setAccept] = useState(false);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const [sched, setSched] = useState<Sched | null>(null);
  useEffect(() => {
    if (!open || sched) return;
    fetch("/api/checkout/deposit", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ preview: true, retreatSlug, departureId }) })
      .then((r) => r.json()).then((j) => j.schedule && setSched(j.schedule)).catch(() => {});
  }, [open, sched, retreatSlug, departureId]);
  const fmt = (c: number, cur: string) => new Intl.NumberFormat("en-IE", { style: "currency", currency: cur.toUpperCase() }).format(c / 100);
  const day = (iso: string) => new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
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
  if (!open) return <button type="button" className="lp-button" onClick={() => setOpen(true)}>Book now{depositLabel ? `, pay ${depositLabel} Retainer` : ""}</button>;
  return (
    <form onSubmit={go} className="lp-pay-form">
      <label>Your email<input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" /></label>
      <details><summary>Cancellation policy</summary><p style={{ whiteSpace: "pre-wrap" }}>{policyText}</p></details>
      <label><input type="checkbox" checked={accept} onChange={(e) => setAccept(e.target.checked)} /> I have read and accept the cancellation policy.</label>
      {sched ? (
        <div className="lp-fine">
          <p><strong>Your payments</strong></p>
          <ul>{sched.payments.map((p) => (<li key={p.seq}>{fmt(p.amountCents, sched.currency)}, {p.seq === 1 ? "today" : `due ${day(p.dueAt)}`}</li>))}</ul>
          {sched.nonRefundable && <p><strong>The whole amount is non-refundable from the moment you book.</strong></p>}
          {sched.payments.length > 1 && <p>We email you a payment link before each later payment is due. <strong>If you miss a payment, you lose your 40% Retainer.</strong></p>}
        </div>
      ) : (<p className="lp-fine">Loading your payment schedule...</p>)}
      {err && <p role="alert">{err}</p>}
      <button type="submit" className="lp-button" disabled={busy || !accept || !sched}>{busy ? "Opening secure payment..." : "Continue to secure payment"}</button>
    </form>
  );
}
