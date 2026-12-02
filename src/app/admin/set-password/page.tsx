"use client";
import { useEffect, useState } from "react";

export default function SetPasswordPage() {
  const [token, setToken] = useState("");
  const [pw, setPw] = useState("");
  const [pw2, setPw2] = useState("");
  const [err, setErr] = useState("");
  const [done, setDone] = useState(false);
  const [busy, setBusy] = useState(false);
  useEffect(() => { setToken(location.hash.slice(1)); history.replaceState(null, "", location.pathname); }, []);
  async function submit(e: React.FormEvent) {
    e.preventDefault(); setErr("");
    if (pw.length < 12) return setErr("Use at least 12 characters.");
    if (pw !== pw2) return setErr("The two passwords do not match.");
    setBusy(true);
    const r = await fetch("/api/admin/set-password", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ token, password: pw }) });
    const j = await r.json().catch(() => ({}));
    setBusy(false);
    if (r.ok) setDone(true); else setErr(j.error || "Something went wrong.");
  }
  const input = "w-full px-3 py-2 rounded-lg border border-beige bg-cream text-sm";
  return (
    <div className="min-h-screen flex items-center justify-center bg-cream p-4">
      <div className="w-full max-w-sm bg-white rounded-2xl border border-beige p-6">
        <h1 className="text-lg font-semibold mb-1">Light Path admin</h1>
        <p className="text-sm text-muted mb-4">Choose your own password. This link works once.</p>
        {done ? (
          <p className="text-sm">Password saved. <a className="underline" href="/admin/login">Sign in</a>.</p>
        ) : !token ? (
          <p className="text-sm text-red-700">Open the private link you were given.</p>
        ) : (
          <form onSubmit={submit} className="grid gap-3">
            <input className={input} type="password" autoComplete="new-password" placeholder="New password (12+ characters)" value={pw} onChange={(e) => setPw(e.target.value)} />
            <input className={input} type="password" autoComplete="new-password" placeholder="Repeat password" value={pw2} onChange={(e) => setPw2(e.target.value)} />
            {err && <p role="alert" className="text-sm text-red-700">{err}</p>}
            <button disabled={busy} className="bg-forest text-cream py-2.5 rounded-xl text-sm font-medium">Save password</button>
          </form>
        )}
      </div>
    </div>
  );
}
