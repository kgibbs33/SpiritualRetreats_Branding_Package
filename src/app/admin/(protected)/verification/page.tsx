"use client";

import { useCallback, useEffect, useState } from "react";
import { AdminShell } from "@/components/admin/AdminShell";

type Doc = { id: string; doc_type: string; filename: string; url: string | null };
type V = { id: string; subject_type: string; subject_id: string; contact_email: string | null; status: string; admin_notes: string | null; verified_by_name: string | null; documents: Doc[] };

export default function VerificationPage() {
  const [rows, setRows] = useState<V[]>([]);
  const [msg, setMsg] = useState("");
  const [type, setType] = useState("retreat_leader");
  const [sid, setSid] = useState("");
  const [email, setEmail] = useState("");
  const load = useCallback(async () => { const r = await fetch("/api/admin/verifications"); if (r.ok) setRows((await r.json()).verifications); }, []);
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => { load(); }, [load]);

  async function create() {
    const r = await fetch("/api/admin/verifications", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ subjectType: type, subjectId: sid.trim(), email: email.trim() || null }) });
    const j = await r.json(); setMsg(r.ok ? `Secure upload link (send it to them): ${j.uploadUrl}` : j.error); if (r.ok) load();
  }
  async function removeDoc(documentId: string) {
    if (!window.confirm("Remove this document permanently?")) return;
    const r = await fetch("/api/admin/verifications", { method: "DELETE", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ documentId }) });
    if (!r.ok) setMsg((await r.json()).error); else load();
  }
  async function set(id: string, status: string) {
    const note = status === "verified" ? "" : window.prompt("Add a note (required):") ?? "";
    if (status !== "verified" && !note) return;
    const r = await fetch("/api/admin/verifications", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id, status, note }) });
    if (!r.ok) setMsg((await r.json()).error); else load();
  }

  return (
    <AdminShell title="Verification">
      <h1 className="text-2xl font-semibold">Identity and business verification</h1>
      <p className="mt-2 max-w-2xl text-sm text-stone-600">Approval of a Retreat Leader, Venue or Facilitator waits for “verified”. Documents are private and shown here through short-lived links.</p>
      <div className="my-6 flex flex-wrap items-end gap-2 rounded-xl bg-white p-4">
        <select value={type} onChange={(e) => setType(e.target.value)} className="rounded border px-2 py-2 text-sm"><option value="retreat_leader">Retreat Leader</option><option value="venue">Venue</option><option value="facilitator">Facilitator</option></select>
        <input value={sid} onChange={(e) => setSid(e.target.value)} placeholder="Submission ID" className="w-80 rounded border px-2 py-2 text-sm" />
        <input value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Contact email (optional)" className="w-64 rounded border px-2 py-2 text-sm" />
        <button onClick={create} className="rounded bg-forest px-4 py-2 text-sm text-white">Request documents / new link</button>
      </div>
      {msg && <p className="mb-4 break-all rounded bg-amber-50 p-3 text-sm">{msg}</p>}
      <div className="space-y-3">{rows.map((v) => (
        <div key={v.id} className="rounded-xl border bg-white p-4 text-sm">
          <div className="flex flex-wrap justify-between gap-2"><strong>{v.subject_type.replace("_", " ")} · {v.subject_id}</strong><span className="rounded bg-stone-100 px-2 py-0.5">{v.status}</span></div>
          {v.contact_email && <p className="text-stone-500">{v.contact_email}</p>}
          <ul className="mt-2 list-disc pl-5">{v.documents.map((d) => <li key={d.id}>{d.doc_type.replace(/_/g, " ")}: {d.url ? <a className="underline" href={d.url} target="_blank" rel="noopener noreferrer">{d.filename}</a> : d.filename} <button className="ml-2 text-red-700 underline" onClick={() => removeDoc(d.id)}>Remove</button></li>)}{v.documents.length === 0 && <li className="list-none text-stone-500">No documents yet.</li>}</ul>
          {v.admin_notes && <p className="mt-2 text-stone-600">Note: {v.admin_notes}</p>}
          <div className="mt-3 flex gap-2"><button onClick={() => set(v.id, "verified")} className="rounded bg-forest px-3 py-1 text-white">Mark verified</button><button onClick={() => set(v.id, "more_info")} className="rounded border px-3 py-1">Ask for more</button><button onClick={() => set(v.id, "rejected")} className="rounded border px-3 py-1">Reject</button></div>
        </div>))}</div>
    </AdminShell>
  );
}
