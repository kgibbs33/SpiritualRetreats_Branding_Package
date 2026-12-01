import { NextResponse } from "next/server";

import { getAdminIdentity } from "@/lib/admin/auth";
import { logAdminAction } from "@/lib/admin/audit";
import { createAdminClient } from "@/lib/supabase/admin";

export const runtime = "nodejs";

/**
 * Stage 1 of two-stage approval (Gordana, 1 Dec 2026).
 * NOTHING in this route publishes a retreat or sends an email. Publication
 * only happens after final listing approval plus an activated membership,
 * which is a later build step.
 */
type Action = "approve_registration" | "request_info" | "info_received" | "reject" | "reset";

const RULES: Record<Action, { from: string[]; to: string; needsNote?: boolean }> = {
  approve_registration: { from: ["pending", "awaiting_info"], to: "registration_approved" },
  request_info: { from: ["pending", "registration_approved"], to: "awaiting_info", needsNote: true },
  info_received: { from: ["awaiting_info"], to: "pending" },
  reject: { from: ["pending", "awaiting_info", "registration_approved"], to: "rejected", needsNote: true },
  reset: { from: ["rejected", "registration_approved", "awaiting_info"], to: "pending" },
};

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const who = await getAdminIdentity();
  if (!who) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  const body = await request.json().catch(() => ({}));
  const raw: string = body?.action ?? "";
  const action = (raw === "approve" ? "approve_registration" : raw) as Action;
  const rule = RULES[action];
  if (!rule) {
    return NextResponse.json({ error: "Unknown action" }, { status: 400 });
  }
  const note = typeof body?.note === "string" ? body.note.trim().slice(0, 2000) : "";
  if (rule.needsNote && !note) {
    return NextResponse.json({ error: "Please add a note explaining why." }, { status: 400 });
  }

  const admin = createAdminClient();
  const { data: sub, error: loadErr } = await admin
    .from("retreat_submissions")
    .select("id, status")
    .eq("id", id)
    .maybeSingle();
  if (loadErr || !sub) {
    return NextResponse.json({ error: "Submission not found" }, { status: 404 });
  }
  if (!rule.from.includes(sub.status)) {
    return NextResponse.json(
      { error: `This registration is "${sub.status}", so that action is not available.` },
      { status: 409 }
    );
  }

  const now = new Date().toISOString();
  const patch: Record<string, unknown> = { status: rule.to, reviewed_by_name: who.name, reviewed_at: now };
  // A new review target starts when we get the requested information back.
  if (action === "info_received" || action === "reset") patch.review_clock_started_at = now;

  // Only change the row if it is still in the status we just read (two people clicking at once).
  const { data: updated, error } = await admin
    .from("retreat_submissions")
    .update(patch)
    .eq("id", id)
    .eq("status", sub.status)
    .select("id");
  if (error) {
    return NextResponse.json({ error: "Update failed." }, { status: 500 });
  }
  if (!updated || updated.length === 0) {
    return NextResponse.json({ error: "Someone else just changed this registration. Refresh and try again." }, { status: 409 });
  }

  await logAdminAction(who, {
    action,
    entityType: "retreat_submission",
    entityId: id,
    fromStatus: sub.status,
    toStatus: rule.to,
    note: note || null,
  });

  return NextResponse.json({ ok: true, status: rule.to });
}
