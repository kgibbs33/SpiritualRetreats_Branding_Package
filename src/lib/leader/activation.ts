import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import { FOUNDING_DEADLINE_ISO } from "@/lib/founding-offer";
import { upsertPublishedRetreatFromSubmission, type RetreatSubmissionRow } from "@/lib/retreats/publish-from-submission";

export class ActivationError extends Error {
  constructor(message: string, public status = 400) {
    super(message);
  }
}

/** Founding Bronze for 2027 (Leader Terms 5.8). Publishes only if the switch is on. */
export async function activateFoundingMembership(admin: SupabaseClient, id: string, actorName: string) {
  const { data: full } = await admin
    .from("retreat_submissions")
    .select("id, retreat_title, location, start_date, end_date, description, price_range, status, category, created_at")
    .eq("id", id)
    .single();
  if (!full) throw new ActivationError("Submission not found", 404);
  if (full.status !== "listing_approved") throw new ActivationError("The listing needs final approval first.", 409);
  // No cap: every registration before the offer end date is eligible (Gordana, 10 Dec 2026).
  if (!(full.created_at < FOUNDING_DEADLINE_ISO)) {
    throw new ActivationError("This registration is not eligible for the Founding Offer.");
  }
  const { error: mErr } = await admin.from("listing_memberships").upsert(
    { submission_id: id, plan: "bronze", kind: "founding_free", status: "active", activated_by_name: actorName, ends_at: "2027-03-31T23:59:59Z" },
    { onConflict: "submission_id" }
  );
  if (mErr) throw new ActivationError("Could not record the membership.", 500);

  let status = "membership_active";
  let note = "Publishing switch is off, so nothing was published.";
  if (process.env.PUBLISH_FROM_APPROVAL_ENABLED === "true") {
    await upsertPublishedRetreatFromSubmission(admin, full as RetreatSubmissionRow);
    status = "live";
    note = "Listing published.";
  }
  const { error } = await admin
    .from("retreat_submissions")
    .update({ status, reviewed_by_name: actorName, reviewed_at: new Date().toISOString() })
    .eq("id", id)
    .eq("status", "listing_approved");
  if (error) throw new ActivationError("Update failed.", 500);
  return { status, note };
}
