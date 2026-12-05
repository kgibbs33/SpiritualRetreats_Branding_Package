import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { createAdminClient } from "@/lib/supabase/admin";
import { FIELDS, FIELD_LABELS, getMember, memberDemoEnabled } from "@/lib/member-demo/core";
import { EditForm } from "./EditForm";

export const metadata: Metadata = { title: "Your listing (demo)", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

export default async function Dashboard() {
  if (!memberDemoEnabled()) notFound();
  const member = await getMember();
  if (!member) redirect("/account");
  const db = createAdminClient();
  const { data: listing } = await db.from("member_demo_listings").select("*").eq("account_id", member.id).limit(1).maybeSingle();
  if (!listing) notFound();
  const { data: changes } = await db.from("member_demo_changes").select("*").eq("listing_id", listing.id).order("submitted_at", { ascending: false }).limit(5);
  const pending = changes?.find((c) => c.status === "pending");
  return (
    <div className="mx-auto max-w-2xl px-4 py-12">
      <p className="rounded-lg border border-amber-300 bg-amber-50 p-3 text-sm text-amber-900">Demo only. This is a made-up listing.</p>
      <div className="mt-4 flex items-center justify-between">
        <h1 className="text-2xl font-semibold text-celestial-navy">Your listing</h1>
        <form action="/api/member-demo/logout" method="post"><button className="text-sm underline">Sign out {member.email}</button></form>
      </div>
      <h2 className="mt-6 text-lg font-semibold">What the public sees now</h2>
      <dl className="mt-2 divide-y rounded border border-stone-200">
        {FIELDS.map((f) => (
          <div key={f} className="p-3"><dt className="text-xs uppercase text-stone-500">{FIELD_LABELS[f]}</dt><dd className="mt-1 whitespace-pre-wrap">{listing[f]}</dd></div>
        ))}
      </dl>
      {pending && <p className="mt-4 rounded border border-stone-300 bg-stone-50 p-3 text-sm">A change is waiting for admin approval. The public version above stays as it is until then. Sending a new change replaces the waiting one.</p>}
      <h2 className="mt-8 text-lg font-semibold">Suggest a change</h2>
      <p className="text-sm text-stone-600">Every change is reviewed by our team before it shows publicly.</p>
      <EditForm initial={{ title: listing.title, summary: listing.summary, dates_text: listing.dates_text, price_text: listing.price_text }} />
      {changes && changes.some((c) => c.status !== "pending") && (
        <>
          <h2 className="mt-8 text-lg font-semibold">Recent decisions</h2>
          <ul className="mt-2 space-y-2 text-sm">
            {changes.filter((c) => c.status !== "pending").map((c) => (
              <li key={c.id} className="rounded border border-stone-200 p-3">{c.status === "approved" ? "Approved" : "Not approved"}{c.admin_note ? `: ${c.admin_note}` : ""}</li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}
