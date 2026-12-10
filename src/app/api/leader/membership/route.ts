import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { resolveLeaderToken, PRIVATE_HEADERS } from "@/lib/leader/tokens";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
const reply = (d: unknown, status = 200) => NextResponse.json(d, { status, headers: PRIVATE_HEADERS });
const BAD = "This link is invalid, expired or replaced. Ask the Light Path team for a new one.";
const VERSION = "Retreat Leader Terms v1.0 (8 Dec 2026)";

export async function GET(req: Request) {
  const t = await resolveLeaderToken(req, "membership");
  if (!t) return reply({ error: BAD }, 401);
  const admin = createAdminClient();
  const [{ data: sub }, { data: draft }, { data: mem }] = await Promise.all([
    admin.from("retreat_submissions").select("status, retreat_title, contact_name").eq("id", t.submissionId).single(),
    admin.from("listing_drafts").select("membership_terms_accepted_at").eq("submission_id", t.submissionId).maybeSingle(),
    admin.from("listing_memberships").select("plan, status").eq("submission_id", t.submissionId).maybeSingle(),
  ]);
  if (!sub) return reply({ error: BAD }, 401);
  return reply({ name: sub.contact_name, title: sub.retreat_title, status: sub.status, plan: "Founding Bronze (free until 31 March 2027)", acceptedAt: draft?.membership_terms_accepted_at ?? null, membership: mem ?? null, terms: VERSION, termsUrl: "/legal/retreat-leaders-terms-v1-30nov2026.pdf" });
}

/** Leader confirms the Founding Bronze membership and the terms. The team then activates it. Nothing is published here and nothing is charged. */
export async function POST(req: Request) {
  const t = await resolveLeaderToken(req, "membership");
  if (!t) return reply({ error: BAD }, 401);
  const body = await req.json().catch(() => null);
  if (body?.acceptTerms !== true) return reply({ error: "Please accept the Retreat Leader Terms to continue." }, 400);
  const admin = createAdminClient();
  const { data: sub } = await admin.from("retreat_submissions").select("status").eq("id", t.submissionId).single();
  if (!sub || !["listing_approved", "membership_active", "live"].includes(sub.status)) return reply({ error: "Your listing is not at this step yet." }, 409);
  const { error } = await admin.from("listing_drafts").upsert({ submission_id: t.submissionId, membership_terms_accepted_at: new Date().toISOString(), membership_terms_version: VERSION }, { onConflict: "submission_id" });
  if (error) return reply({ error: "Could not save." }, 503);
  return reply({ ok: true, message: "Thank you. The team will activate your Founding membership. No payment is needed." });
}
