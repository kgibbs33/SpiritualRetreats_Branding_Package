import { notFound } from "next/navigation";
import { createAdminClient } from "@/lib/supabase/admin";
import { FIELD_LABELS, memberDemoEnabled, type Field } from "@/lib/member-demo/core";
import { ReviewButtons } from "./ReviewButtons";

export const dynamic = "force-dynamic";

export default async function MemberChangesPage() {
  if (!memberDemoEnabled()) notFound();
  const db = createAdminClient();
  const { data } = await db.from("member_demo_changes").select("id,changes,status,submitted_at,account_id,reviewed_by_name,admin_note").order("submitted_at", { ascending: false }).limit(50);
  const ids = [...new Set((data ?? []).map((c) => c.account_id))];
  const { data: accts } = ids.length ? await db.from("member_demo_accounts").select("id,email,kind").in("id", ids) : { data: [] as { id: string; email: string; kind: string }[] };
  const email = new Map((accts ?? []).map((a) => [a.id, `${a.email} (${a.kind})`]));
  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <h1 className="text-2xl font-semibold">Member changes (demo)</h1>
      <p className="mt-1 text-sm text-stone-600">Demo accounts only. Approving updates the demo listing, never a real retreat.</p>
      <div className="mt-6 space-y-4">
        {(data ?? []).length === 0 && <p>No changes yet.</p>}
        {(data ?? []).map((c) => (
          <div key={c.id} className="rounded border border-stone-300 p-4">
            <p className="text-sm text-stone-600">{email.get(c.account_id)} · {new Date(c.submitted_at).toISOString().slice(0, 16).replace("T", " ")} UTC · <b>{c.status}</b>{c.reviewed_by_name ? ` by ${c.reviewed_by_name}` : ""}</p>
            <table className="mt-3 w-full text-sm">
              <tbody>
                {Object.entries(c.changes as Record<string, { old: string; new: string }>).map(([f, v]) => (
                  <tr key={f} className="align-top"><td className="w-24 pr-2 font-medium">{FIELD_LABELS[f as Field] ?? f}</td><td className="pr-2 text-red-800 line-through">{v.old}</td><td className="text-green-800">{v.new}</td></tr>
                ))}
              </tbody>
            </table>
            {c.status === "pending" && <ReviewButtons id={c.id} />}
            {c.admin_note && <p className="mt-2 text-sm">Note: {c.admin_note}</p>}
          </div>
        ))}
      </div>
    </div>
  );
}
