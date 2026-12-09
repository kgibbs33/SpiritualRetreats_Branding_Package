"use client";

import { useCallback, useEffect, useState } from "react";
import { AdminShell } from "@/components/admin/AdminShell";

type N = { id: string; kind: string; channel: string; received_at: string; effective_date: string | null; contact_email: string | null; details: string | null; recorded_by_name: string | null };

export default function NoticesPage() {
  const [rows, setRows] = useState<N[]>([]);
  const [msg, setMsg] = useState("");
  const [f, setF] = useState({ kind: "do_not_renew", channel: "email", email: "", receivedAt: new Date().toISOString().slice(0, 16), effectiveDate: "", details: "" });
  const load = useCallback(async () => { const r = await fetch("/api/admin/notices"); if (r.ok) setRows((await r.json()).notices); }, []);
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => { load(); }, [load]);
  async function save() {
    const r = await fetch("/api/admin/notices", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...f, receivedAt: new Date(f.receivedAt).toISOString() }) });
    const j = await r.json(); setMsg(r.ok ? "Saved with the date received." : j.error); if (r.ok) load();
  }
  const inp = "rounded border px-2 py-2 text-sm";
  return (
    <AdminShell title="Notices" subtitle="Cancellation, downgrade and do-not-renew notices, recorded on the date received">
      <div className="mb-6 grid max-w-3xl gap-2 rounded-xl bg-white p-4 sm:grid-cols-2">
        <select className={inp} value={f.kind} onChange={(e) => setF({ ...f, kind: e.target.value })}><option value="do_not_renew">Do not renew</option><option value="cancel_membership">Cancel membership</option><option value="downgrade">Downgrade</option><option value="close_account">Close account</option><option value="other">Other</option></select>
        <select className={inp} value={f.channel} onChange={(e) => setF({ ...f, channel: e.target.value })}><option value="email">Received by email</option><option value="account">Received in the account</option></select>
        <input className={inp} placeholder="Their email" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} />
        <input className={inp} type="datetime-local" value={f.receivedAt} onChange={(e) => setF({ ...f, receivedAt: e.target.value })} aria-label="Date received" />
        <input className={inp} type="date" value={f.effectiveDate} onChange={(e) => setF({ ...f, effectiveDate: e.target.value })} aria-label="Effective date" />
        <input className={inp} placeholder="Details" value={f.details} onChange={(e) => setF({ ...f, details: e.target.value })} />
        <button onClick={save} className="rounded bg-forest px-4 py-2 text-sm text-white sm:col-span-2">Record notice</button>
        {msg && <p className="text-sm sm:col-span-2">{msg}</p>}
        <p className="text-xs text-stone-500 sm:col-span-2">A notice received less than 30 days before a renewal applies from the following renewal. Closing an account does not skip the 30-day notice or refund fees already paid.</p>
      </div>
      <table className="w-full max-w-4xl text-left text-sm"><thead><tr><th>Received</th><th>Type</th><th>Channel</th><th>Effective</th><th>Email</th><th>By</th></tr></thead><tbody>
        {rows.map((n) => <tr key={n.id} className="border-t"><td>{new Date(n.received_at).toLocaleString("en-GB")}</td><td>{n.kind.replace(/_/g, " ")}</td><td>{n.channel}</td><td>{n.effective_date ?? ""}</td><td>{n.contact_email ?? ""}</td><td>{n.recorded_by_name}</td></tr>)}
      </tbody></table>
    </AdminShell>
  );
}
