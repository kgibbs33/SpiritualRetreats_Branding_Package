import { NextResponse } from "next/server";

import { getAdminIdentity } from "@/lib/admin/auth";
import { logAdminAction } from "@/lib/admin/audit";
import { createAdminClient } from "@/lib/supabase/admin";
import { FOUNDING_DEADLINE_ISO, FOUNDING_LIMIT } from "@/lib/founding-offer";
import { upsertPublishedRetreatFromSubmission, type RetreatSubmissionRow } from "@/lib/retreats/publish-from-submission";

export const runtime = "nodejs";

/**
 * Stage 1 of two-stage approval (Gordana, 1 Dec 2026).
 * NOTHING in this route publishes a retreat or sends an email. Publication
 * only happens after final listing approval plus an activated membership,
 * which is a later build step.
 */
type Action = "approve_registration" | "request_info" | "info_received" | "reject" | "reset" | "listing_submitted" | "approve_listing" | "activate_founding";

const RULES: Record<Action, { from: string[]; to: string; needsNote?: boolean }> = {
  approve_registration: { from: ["pending", "awaiting_info"], to: "registration_approved" },
  request_info: { from: ["pending", "registration_approved"], to: "awaiting_info", needsNote: true },
  info_received: { from: ["awaiting_info"], to: "pending" },
  reject: { from: ["pending", "awaiting_info", "registration_approved", "listing_submitted", "listing_approved"], to: "rejected", needsNote: true },
  reset: { from: ["rejected", "registration_approved", "awaiting_info"], to: "pending" },
  // Stage 2: the leader submits the detailed listing (marked here until leader accounts exist), then final approval, then membership.
  listing_submitted: { from: ["registration_approved"], to: "listing_submitted" },
  approve_listing: { from: ["listing_submitted"], to: "listing_approved" },
  activate_founding: { from: ["listing_approved"], to: "membership_active" },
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

  let publishNote = "";
  let finalStatus = rule.to;
  if (action === "activate_founding") {
    const { data: full } = await admin
      .from("retreat_submissions")
      .select("id, retreat_title, location, start_date, end_date, description, price_range, status, category, created_at")
      .eq("id", id)
      .single();
    if (!full) return NextResponse.json({ error: "Submission not found" }, { status: 404 });
    // Eligible: registered before the deadline and within the first 500 non-declined registrations by registration date.
    const { count: earlier } = await admin
      .from("retreat_submissions")
      .select("id", { count: "exact", head: true })
      .lt("created_at", FOUNDING_DEADLINE_ISO)
      .neq("status", "rejected")
      .lte("created_at", full.created_at);
    const eligible = full.created_at < FOUNDING_DEADLINE_ISO && (earlier ?? 0) <= FOUNDING_LIMIT;
    if (!eligible) {
      return NextResponse.json({ error: "This registration is not eligible for the Founding Offer." }, { status: 400 });
    }
    const { error: mErr } = await admin.from("listing_memberships").upsert(
      { submission_id: id, plan: "bronze", kind: "founding_free", status: "active", activated_by_name: who.name, ends_at: "2027-12-31T23:59:59Z" },
      { onConflict: "submission_id" }
    );
    if (mErr) return NextResponse.json({ error: "Could not record the membership." }, { status: 500 });
    // Publication only happens here (final approval + active membership), and only when the switch is on.
    if (process.env.PUBLISH_FROM_APPROVAL_ENABLED === "true") {
      await upsertPublishedRetreatFromSubmission(admin, full as RetreatSubmissionRow);
      finalStatus = "live";
      publishNote = "Listing published.";
    } else {
      publishNote = "Publishing switch is off, so nothing was published.";
    }
  }

  const now = new Date().toISOString();
  const patch: Record<string, unknown> = { status: finalStatus, reviewed_by_name: who.name, reviewed_at: now };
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
    toStatus: finalStatus,
    note: [note, publishNote].filter(Boolean).join(" ") || null,
  });

  return NextResponse.json({ ok: true, status: finalStatus, note: publishNote || undefined });
}
