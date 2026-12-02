import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { resolveLeaderToken, PRIVATE_HEADERS } from "@/lib/leader/tokens";
import { listingDetailsSchema } from "@/lib/leader/listing";

export const runtime = "nodejs";
const reply = (d: unknown, status = 200) => NextResponse.json(d, { status, headers: PRIVATE_HEADERS });

export async function POST(req: Request) {
  const t = await resolveLeaderToken(req, "account");
  if (!t) return reply({ error: "This link is invalid, expired or replaced." }, 401);
  const body = await req.json().catch(() => null);
  if (body?.confirm !== true) return reply({ error: "Please confirm the information is accurate." }, 400);
  const parsed = listingDetailsSchema.safeParse(body?.details);
  if (!parsed.success) return reply({ error: "Please complete the required details: title, location, country, dates, price and a description of at least 20 characters." }, 400);
  const admin = createAdminClient();
  const now = new Date().toISOString();
  const { error: dErr } = await admin.from("listing_drafts").upsert({ submission_id: t.submissionId, details: parsed.data, updated_at: now, submitted_at: now }, { onConflict: "submission_id" });
  if (dErr) return reply({ error: "Could not save." }, 503);
  const { data: moved } = await admin
    .from("retreat_submissions")
    .update({ status: "listing_submitted", review_clock_started_at: now })
    .eq("id", t.submissionId)
    .eq("status", "registration_approved")
    .select("id");
  if (!moved?.length) return reply({ error: "This listing was already submitted." }, 409);
  await admin.from("admin_audit_log").insert({ actor_name: "Leader (secure link)", action: "listing_submitted", entity_type: "retreat_submission", entity_id: t.submissionId, from_status: "registration_approved", to_status: "listing_submitted" });
  return reply({ ok: true, message: "Submitted for final review. Nothing is published yet. The team aims to review within 5 working days." }, 201);
}
