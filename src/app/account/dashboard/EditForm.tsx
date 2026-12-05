"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";

type V = { title: string; summary: string; dates_text: string; price_text: string };
const L: Record<keyof V, string> = { title: "Title", summary: "Description", dates_text: "Dates", price_text: "Price" };

export function EditForm({ initial }: { initial: V }) {
  const [v, setV] = useState<V>(initial);
  const [msg, setMsg] = useState<string | null>(null);
  const router = useRouter();
  async function save(e: React.FormEvent) {
    e.preventDefault(); setMsg(null);
    const r = await fetch("/api/member-demo/change", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(v) });
    const j = await r.json().catch(() => ({}));
    if (r.ok) { setMsg("Sent for approval. The public listing is unchanged until an admin approves it."); router.refresh(); }
    else setMsg(j.error === "no_changes" ? "Nothing changed." : j.error === "title_required" ? "Title is required." : "Could not save. Try again.");
  }
  return (
    <form onSubmit={save} className="mt-3 space-y-3">
      {(Object.keys(L) as (keyof V)[]).map((k) => (
        <label key={k} className="block text-sm font-medium">{L[k]}
          {k === "summary" ? (
            <textarea rows={5} maxLength={2000} value={v[k]} onChange={(e) => setV({ ...v, [k]: e.target.value })} className="mt-1 w-full rounded border border-stone-300 p-2" />
          ) : (
            <input maxLength={120} value={v[k]} onChange={(e) => setV({ ...v, [k]: e.target.value })} className="mt-1 w-full rounded border border-stone-300 p-2" />
          )}
        </label>
      ))}
      <button className="h-11 rounded-xl bg-sacred-gold px-6 text-sm font-semibold text-celestial-navy">Send for approval</button>
      {msg && <p className="text-sm">{msg}</p>}
    </form>
  );
}
