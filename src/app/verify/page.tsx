"use client";

import { useEffect, useState } from "react";

const TYPES: [string, string][] = [
  ["identity_document", "Identity document (passport, national ID card or photo driving licence)"],
  ["proof_of_address", "Proof of address (dated within the last three months)"],
  ["business_registration", "Business registration (where applicable)"],
  ["authority_to_represent", "Authority to represent the business or venue (where applicable)"],
  ["qualification", "Qualifications"],
  ["permit_licence", "Permits and licences"],
  ["insurance", "Insurance"],
  ["other", "Other supporting document"],
];

export default function VerifyPage() {
  const [token, setToken] = useState("");
  const [docType, setDocType] = useState("identity_document");
  const [file, setFile] = useState<File | null>(null);
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState<string[]>([]);
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => { setToken(window.location.hash.replace(/^#/, "")); }, []);

  async function upload() {
    if (!file || busy) return;
    setBusy(true); setMsg("");
    const fd = new FormData(); fd.append("file", file); fd.append("docType", docType);
    const r = await fetch("/api/verification/upload", { method: "POST", headers: { Authorization: `Bearer ${token}` }, body: fd });
    const j = await r.json().catch(() => ({}));
    setBusy(false);
    if (!r.ok) { setMsg(j.error || "Upload failed. Please try again."); return; }
    setDone((d) => [...d, `${TYPES.find((t) => t[0] === docType)?.[1].split(" (")[0]}: ${file.name}`]); setFile(null);
  }

  return (
    <div className="mx-auto max-w-2xl px-5 py-16">
      <h1 className="font-[family-name:var(--font-display)] text-4xl text-forest-green">Verify your identity and business</h1>
      <p className="mt-4 text-stone-700">We check every Retreat Leader, Venue and Facilitator before approval. Upload the documents we asked for below, one at a time. Only authorised Light Path Retreats staff can see them, they are never shown on public pages, and we keep them only as long as needed.</p>
      {!token ? <p className="mt-8 rounded-xl bg-amber-50 p-4 text-sm">Please open the secure link we sent you.</p> : (
        <div className="mt-8 space-y-4">
          <label className="block text-sm font-semibold">Document type
            <select value={docType} onChange={(e) => setDocType(e.target.value)} className="mt-1 block w-full rounded-xl border-2 border-beige bg-white px-3 py-3 font-normal">
              {TYPES.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
            </select></label>
          <label className="block text-sm font-semibold">File (PDF, JPG, PNG or WebP, up to 10 MB)
            <input type="file" accept=".pdf,image/jpeg,image/png,image/webp" onChange={(e) => setFile(e.target.files?.[0] ?? null)} className="mt-1 block w-full text-sm font-normal" /></label>
          <button type="button" onClick={upload} disabled={!file || busy} className="rounded-full bg-forest px-8 py-3 text-sm font-semibold text-white disabled:opacity-50">{busy ? "Uploading…" : "Upload document"}</button>
          {msg && <p role="alert" className="text-sm text-red-600">{msg}</p>}
          {done.length > 0 && <div className="rounded-xl bg-white p-4 text-sm"><p className="font-semibold">Received</p><ul className="mt-2 list-disc pl-5">{done.map((d) => <li key={d}>{d}</li>)}</ul><p className="mt-3 text-stone-600">Thank you. Our team will review your documents and may ask for more.</p></div>}
        </div>
      )}
    </div>
  );
}
