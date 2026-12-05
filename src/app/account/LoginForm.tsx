"use client";
import { useState } from "react";

export function LoginForm() {
  const [email, setEmail] = useState("");
  const [kind, setKind] = useState("planner");
  const [msg, setMsg] = useState<string | null>(null);
  const [link, setLink] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  async function go(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true); setMsg(null); setLink(null);
    const r = await fetch("/api/member-demo/login", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email, kind }) });
    const j = await r.json().catch(() => ({}));
    setBusy(false);
    if (!r.ok) return setMsg(j.error === "invalid_email" ? "Please check the email address." : "Something went wrong. Try again later.");
    if (j.demoLink) setLink(j.demoLink);
    else setMsg("Your link is on its way. (Email sending is not set up yet, so ask the team for a link.)");
  }
  return (
    <form onSubmit={go} className="mt-6 space-y-4">
      <input type="text" name="website" tabIndex={-1} autoComplete="off" className="hidden" />
      <label className="block text-sm font-medium">Email
        <input required type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="mt-1 w-full rounded border border-stone-300 p-2" />
      </label>
      <label className="block text-sm font-medium">I am a
        <select value={kind} onChange={(e) => setKind(e.target.value)} className="mt-1 w-full rounded border border-stone-300 p-2">
          <option value="planner">Retreat planner</option>
          <option value="venue">Venue</option>
        </select>
      </label>
      <button disabled={busy} className="h-11 rounded-xl bg-sacred-gold px-6 text-sm font-semibold text-celestial-navy">{busy ? "Please wait" : "Send me a sign-in link"}</button>
      {msg && <p className="text-sm text-stone-700">{msg}</p>}
      {link && <p className="rounded border border-stone-300 p-3 text-sm">Demo link (no email sender yet): <a className="underline break-all" href={link}>{link}</a></p>}
    </form>
  );
}
