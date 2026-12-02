"use client";
import { useEffect, useState } from "react";

export function FoundingCounter() {
  const [s, setS] = useState<{ limit: number; placesLeft: number; open: boolean } | null>(null);
  useEffect(() => {
    fetch("/api/founding-offer").then((r) => (r.ok ? r.json() : null)).then(setS).catch(() => setS(null));
  }, []);
  if (!s) return null;
  return (
    <p className="rounded-xl bg-white p-4 text-sm leading-6" aria-live="polite">
      <strong>Founding places:</strong> {s.open ? `${s.placesLeft} of ${s.limit} left` : "all places taken or the offer has closed"}. Eligibility goes by registration date, subject to approval.
    </p>
  );
}
