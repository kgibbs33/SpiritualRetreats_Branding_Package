"use client";
import { useEffect, useState } from "react";

type M = { name: string; title: string; status: string; plan: string; acceptedAt: string | null; terms: string; termsUrl: string };

export function MembershipPortal() {
  const [token, setToken] = useState("");
  const [m, setM] = useState<M | null>(null);
  const [ok, setOk] = useState(false);
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const t = location.hash.slice(1) || sessionStorage.getItem("lp-membership-token") || "";
    history.replaceState(null, "", location.pathname);
    if (!t) { setErr("Open the private link from your email."); return; }
    sessionStorage.setItem("lp-membership-token", t);
    setToken(t);
    fetch("/api/leader/membership", { headers: { Authorization: "Bearer " + t } })
      .then(async (r) => { const j = await r.json(); if (!r.ok) throw new Error(j.error); return j; })
      .then(setM).catch((e) => setErr(e.message || "Could not load."));
  }, []);

  async function accept() {
    setBusy(true); setErr("");
    try {
      const r = await fetch("/api/leader/membership", { method: "POST", headers: { Authorization: "Bearer " + token, "Content-Type": "application/json" }, body: JSON.stringify({ acceptTerms: true }) });
      const j = await r.json();
      if (!r.ok) throw new Error(j.error);
      setMsg(j.message); setM(m && { ...m, acceptedAt: new Date().toISOString() });
    } catch (e) { setErr((e as Error).message); } finally { setBusy(false); }
  }

  return (
    <main className="operator-page"><div className="operator-wrap">
      <p className="operator-kicker">LIGHT PATH RETREATS · MEMBERSHIP</p>
      <h1>{m ? `Your listing is approved, ${m.name}.` : "Activate your membership"}</h1>
      {err && <p role="alert" className="operator-error">{err}</p>}
      {msg && <p role="status" className="operator-success">{msg}</p>}
      {m && (
        <>
          <p className="operator-lede">{m.title}</p>
          <p><strong>Plan:</strong> {m.plan}. Nothing is charged. The Founding Offer makes Bronze free until 31 March 2027. From 1 April 2027 Bronze is €12.22 a month, unless you choose another membership or cancel by 1 March 2027.</p>
          <p>Please read the <a href={m.termsUrl} target="_blank" rel="noreferrer">{m.terms}</a>.</p>
          {m.acceptedAt || msg
            ? <p role="status">You accepted the terms. The team will activate your membership and publish your listing.</p>
            : (<>
              <label><input type="checkbox" checked={ok} onChange={(e) => setOk(e.target.checked)} /> {" "}I have read and accept the {m.terms}.</label>
              <p><button type="button" disabled={!ok || busy} onClick={accept}>Accept and continue</button></p>
            </>)}
        </>
      )}
    </div></main>
  );
}
