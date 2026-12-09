import { NextResponse } from "next/server";
import { getAdminIdentity } from "@/lib/admin/auth";
import { logAdminAction } from "@/lib/admin/audit";
import { createAdminClient } from "@/lib/supabase/admin";

export const runtime = "nodejs";
const KINDS = ["cancel_membership", "downgrade", "do_not_renew", "close_account", "other"];

export async function GET() {
  const who = await getAdminIdentity();
  if (!who) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { data } = await createAdminClient().from("legal_notices").select("*").order("received_at", { ascending: false }).limit(200);
  return NextResponse.json({ notices: data ?? [] });
}

/** Records a notice on the date it was received (account or email). Sending the written confirmation stays a manual step until the email wording is approved. */
export async function POST(request: Request) {
  const who = await getAdminIdentity();
  if (!who) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const b = await request.json().catch(() => ({}));
  if (!KINDS.includes(b.kind) || !["account", "email"].includes(b.channel)) return NextResponse.json({ error: "Choose a notice type and channel." }, { status: 400 });
  const received = b.receivedAt ? new Date(b.receivedAt) : new Date();
  if (Number.isNaN(received.getTime())) return NextResponse.json({ error: "Invalid date." }, { status: 400 });
  const row = {
    subject_type: ["retreat_leader", "venue", "facilitator"].includes(b.subjectType) ? b.subjectType : "retreat_leader",
    subject_id: /^[0-9a-f-]{36}$/i.test(b.subjectId ?? "") ? b.subjectId : null,
    contact_email: typeof b.email === "string" ? b.email.slice(0, 200) : null,
    kind: b.kind, channel: b.channel, received_at: received.toISOString(),
    effective_date: typeof b.effectiveDate === "string" && b.effectiveDate ? b.effectiveDate : null,
    details: typeof b.details === "string" ? b.details.slice(0, 2000) : null, recorded_by_name: who.name,
  };
  const { data, error } = await createAdminClient().from("legal_notices").insert(row).select("id").single();
  if (error) return NextResponse.json({ error: "Could not save the notice." }, { status: 500 });
  await logAdminAction(who, { action: "notice_recorded", entityType: "legal_notice", entityId: data.id, note: `${row.kind} via ${row.channel}` });
  return NextResponse.json({ ok: true, id: data.id });
}
