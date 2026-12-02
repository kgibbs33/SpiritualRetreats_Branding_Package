"use client";

import { useCallback, useEffect, useState } from "react";
import { AdminShell } from "@/components/admin/AdminShell";

type User = { id: string; email: string; display_name: string; role: string; active: boolean; last_login_at: string | null };
type Entry = { id: string; admin_name: string; action: string; entity_type: string; entity_id: string | null; from_status: string | null; to_status: string | null; note: string | null; created_at: string };

const LABELS: Record<string, string> = {
  approve_registration: "Approved the registration",
  request_info: "Asked for more information",
  info_received: "Marked information received",
  reject: "Declined",
  reset: "Reset to pending",
  add_admin_user: "Added a team member",
  admin_setup_link: "Made a set-password link for",
  change_admin_email: "Changed an account email",
  set_password: "Set their password",
  enable_admin_user: "Switched an account on",
  disable_admin_user: "Switched an account off",
};

function when(d: string) {
  return new Date(d).toLocaleString("en-GB", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit", timeZone: "Europe/London" }) + " UK";
}

export default function TeamPage() {
  const [me, setMe] = useState<{ id: string; role: string } | null>(null);
  const [users, setUsers] = useState<User[]>([]);
  const [log, setLog] = useState<Entry[]>([]);
  const [msg, setMsg] = useState("");
  const [form, setForm] = useState({ display_name: "", email: "", role: "reviewer" });
  const [link, setLink] = useState("");

  const load = useCallback(() => {
    fetch("/api/admin/team").then((r) => r.json()).then((j) => {
      setMe(j.me ?? null);
      setUsers(j.users ?? []);
      setLog(j.log ?? []);
    });
  }, []);
  useEffect(() => { load(); }, [load]);

  async function post(payload: object) {
    setMsg("");
    const res = await fetch("/api/admin/team", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
    const j = await res.json();
    setMsg(res.ok ? "Saved." : `Error: ${j.error}`);
    if (res.ok && j.setupLink) setLink(j.setupLink);
    if (res.ok) load();
    return res.ok;
  }

  const input = "w-full px-3 py-2 rounded-lg border border-beige bg-cream text-sm";
  return (
    <AdminShell title="Team and activity" subtitle="Individual admin logins and who did what">
      {msg && <div className="mb-4 px-4 py-3 rounded-xl bg-emerald-50 border border-emerald-200 text-sm text-emerald-700">{msg}</div>}
      {link && (
        <div className="mb-4 px-4 py-3 rounded-xl bg-amber-50 border border-amber-200 text-sm break-all">
          <div className="font-medium mb-1">One-time set-password link (shown once, works for 72 hours, single use). Send it to the person yourself, not in a group chat:</div>
          <code>{link}</code>
        </div>
      )}
      <div className="bg-white rounded-2xl border border-beige overflow-hidden mb-6">
        <table className="w-full text-sm">
          <thead><tr className="border-b border-beige bg-cream/50 text-left text-xs uppercase text-muted">
            <th className="px-5 py-3">Name</th><th className="px-5 py-3">Email</th><th className="px-5 py-3">Role</th><th className="px-5 py-3">Last sign-in</th><th className="px-5 py-3" />
          </tr></thead>
          <tbody className="divide-y divide-beige">
            {users.map((u) => (
              <tr key={u.id} className={u.active ? "" : "opacity-50"}>
                <td className="px-5 py-3 font-medium">{u.display_name}{me?.id === u.id ? " (you)" : ""}</td>
                <td className="px-5 py-3 text-muted">{u.email}</td>
                <td className="px-5 py-3 capitalize">{u.role}</td>
                <td className="px-5 py-3 text-muted">{u.last_login_at ? when(u.last_login_at) : "Never"}</td>
                <td className="px-5 py-3 text-right">
                  {me?.role === "owner" && (
                    <>
                    <button className="text-xs text-forest hover:underline mr-3" onClick={() => { setLink(""); post({ action: "setup_link", id: u.id }); }}>Set-password link</button>
                    <button className="text-xs text-forest hover:underline mr-3" onClick={() => { const e = prompt("New email for " + u.display_name, u.email); if (e && e !== u.email) post({ action: "change_email", id: u.id, email: e }); }}>Change email</button>
                    </>
                  )}
                  {me?.role === "owner" && me.id !== u.id && (
                    <button className="text-xs text-forest hover:underline" onClick={() => post({ action: "set_active", id: u.id, active: !u.active })}>
                      {u.active ? "Switch off" : "Switch on"}
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {me?.role === "owner" && (
        <form
          className="bg-white rounded-2xl border border-beige p-5 mb-6 grid gap-3 sm:grid-cols-2"
          onSubmit={async (e) => { e.preventDefault(); if (await post({ action: "add", ...form })) setForm({ display_name: "", email: "", role: "reviewer" }); }}
        >
          <h2 className="sm:col-span-2 font-semibold">Add a team member</h2>
          <input className={input} placeholder="Name" value={form.display_name} onChange={(e) => setForm({ ...form, display_name: e.target.value })} required />
          <input className={input} type="email" placeholder="Their own email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required />
          <select className={input} value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })}>
            <option value="reviewer">Reviewer (can review and approve)</option>
            <option value="owner">Owner (can also manage the team)</option>
          </select>
          <button className="sm:col-span-2 bg-forest text-cream py-2.5 rounded-xl text-sm font-medium">Add team member</button>
        </form>
      )}

      <h2 className="font-semibold mb-2">Recent activity</h2>
      <div className="bg-white rounded-2xl border border-beige overflow-hidden">
        {log.length === 0 ? <div className="py-10 text-center text-sm text-muted">Nothing yet.</div> : (
          <ul className="divide-y divide-beige text-sm">
            {log.map((l) => (
              <li key={l.id} className="px-5 py-3">
                <span className="font-medium">{l.admin_name}</span> {LABELS[l.action] ?? l.action}
                {l.to_status ? <span className="text-muted"> ({l.from_status} to {l.to_status})</span> : null}
                <span className="text-muted"> · {when(l.created_at)}</span>
                {l.note && <div className="text-muted mt-0.5">Note: {l.note}</div>}
              </li>
            ))}
          </ul>
        )}
      </div>
    </AdminShell>
  );
}
