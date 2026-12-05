"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";

export function ReviewButtons({ id }: { id: string }) {
  const [note, setNote] = useState("");
  const [err, setErr] = useState<string | null>(null);
  const router = useRouter();
  async function go(decision: "approve" | "reject") {
    setErr(null);
    const r = await fetch("/api/member-demo/review", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id, decision, note }) });
    if (r.ok) router.refresh(); else setErr("Could not save. It may already be decided.");
  }
  return (
    <div className="mt-3 flex flex-wrap items-center gap-2">
      <input value={note} onChange={(e) => setNote(e.target.value)} placeholder="Optional note to the member" className="min-w-0 flex-1 rounded border border-stone-300 p-2 text-sm" />
      <button onClick={() => go("approve")} className="rounded bg-green-700 px-4 py-2 text-sm text-white">Approve</button>
      <button onClick={() => go("reject")} className="rounded bg-stone-700 px-4 py-2 text-sm text-white">Reject</button>
      {err && <span className="text-sm text-red-700">{err}</span>}
    </div>
  );
}
