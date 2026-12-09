import { NextResponse } from "next/server";

import { getAdminIdentity } from "@/lib/admin/auth";
import { logAdminAction } from "@/lib/admin/audit";
import { createAdminClient } from "@/lib/supabase/admin";
import { ActivationError, activateFoundingMembership } from "@/lib/leader/activation";
import { gateEnabled, isVerified, requestVerification } from "@/lib/verification";
import { createLeaderToken } from "@/lib/leader/tokens";
import { registrationApprovedEmail, listingApprovedEmail } from "@/lib/mail/approval-templates";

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

const singleStep = () => process.env.SINGLE_STEP_APPROVAL === "1";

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
  const single = action === "approve_registration" && singleStep();
  // Single-step approval (checklist 8 Dec, RL 4.1, 5.2). Off unless SINGLE_STEP_APPROVAL=1: one approval, then one email with the secure membership link.
  const rule = single ? { from: ["pending", "awaiting_info"], to: "listing_approved" } : RULES[action];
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

  // Verification gate (checklist 11, RL 4.1A). Off unless VERIFICATION_GATE_ENABLED=1.
  if (action === "approve_registration" && gateEnabled() && !(await isVerified("retreat_leader", id))) {
    const v = await requestVerification("retreat_leader", id);
    return NextResponse.json({ error: "Verification is not complete yet. Open Verification in the admin menu, review the documents and mark them verified before approving.", verificationUploadUrl: `${new URL(request.url).origin}/verify#${v.token}` }, { status: 409 });
  }

  let publishNote = "";
  let finalStatus = rule.to;
  const extra: Record<string, unknown> = {};
  if (action === "activate_founding") {
    try {
      const r = await activateFoundingMembership(admin, id, who.name);
      await logAdminAction(who, { action, entityType: "retreat_submission", entityId: id, fromStatus: sub.status, toStatus: r.status, note: [note, r.note].filter(Boolean).join(" ") || null });
      return NextResponse.json({ ok: true, status: r.status, note: r.note });
    } catch (e) {
      if (e instanceof ActivationError) return NextResponse.json({ error: e.message }, { status: e.status });
      throw e;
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

  // Secure links for the leader. The emails are drafted but NOT sent (dry run) until Gordana approves the wording.
  const origin = new URL(request.url).origin;
  if (single) {
    const { data: person } = await admin.from("retreat_submissions").select("contact_name, email, retreat_title").eq("id", id).single();
    const token = await createLeaderToken(id, "membership");
    const url = `${origin}/membership#${token}`;
    extra.leaderLink = { purpose: "membership", url };
    if (person) {
      const mail = listingApprovedEmail({ name: person.contact_name, retreatTitle: person.retreat_title, membershipUrl: url, founding: true });
      extra.emailDraft = { to: person.email, subject: mail.subject, sent: false };
    }
  } else if (action === "approve_registration" || action === "approve_listing") {
    const { data: person } = await admin.from("retreat_submissions").select("contact_name, email, retreat_title").eq("id", id).single();
    const purpose = action === "approve_registration" ? "account" : "membership";
    const token = await createLeaderToken(id, purpose);
    const url = `${origin}/${purpose === "account" ? "leader" : "membership"}#${token}`;
    extra.leaderLink = { purpose, url };
    if (person) {
      const mail = action === "approve_registration"
        ? registrationApprovedEmail({ name: person.contact_name, retreatTitle: person.retreat_title, accountUrl: url })
        : listingApprovedEmail({ name: person.contact_name, retreatTitle: person.retreat_title, membershipUrl: url, founding: true });
      extra.emailDraft = { to: person.email, subject: mail.subject, sent: false };
    }
  }
  return NextResponse.json({ ok: true, status: finalStatus, note: publishNote || undefined, ...extra });
}
