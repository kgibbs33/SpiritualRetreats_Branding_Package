"use client";
import { useEffect, useState } from "react";

export function FoundingCounter() {
  const [s, setS] = useState<{ open: boolean } | null>(null);
  useEffect(() => {
    fetch("/api/founding-offer").then((r) => (r.ok ? r.json() : null)).then(setS).catch(() => setS(null));
  }, []);
  if (!s || !s.open) return null;
  return (
    <p className="rounded-xl bg-white p-4 text-sm leading-6" aria-live="polite">
      <strong>Founding Offer:</strong> Bronze membership is free until 31 March 2027 for every eligible listing approved and activated by then. There is no limit on the number of places.
    </p>
  );
}
