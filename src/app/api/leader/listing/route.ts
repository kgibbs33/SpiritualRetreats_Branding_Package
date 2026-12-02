import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { resolveLeaderToken, PRIVATE_HEADERS } from "@/lib/leader/tokens";
import { draftSchema } from "@/lib/leader/listing";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
const reply = (d: unknown, status = 200) => NextResponse.json(d, { status, headers: PRIVATE_HEADERS });
const BAD = "This link is invalid, expired or replaced. Ask the Light Path team for a new one.";

export async function GET(req: Request) {
  const t = await resolveLeaderToken(req, "account");
  if (!t) return reply({ error: BAD }, 401);
  const admin = createAdminClient();
  const [{ data: sub }, { data: draft }] = await Promise.all([
    admin.from("retreat_submissions").select("status, retreat_title, contact_name, location, description, price_range").eq("id", t.submissionId).single(),
    admin.from("listing_drafts").select("details, submitted_at").eq("submission_id", t.submissionId).maybeSingle(),
  ]);
  if (!sub) return reply({ error: BAD }, 401);
  const base = { title: sub.retreat_title ?? "", location: sub.location ?? "", description: sub.description ?? "", price: sub.price_range ?? "" };
  return reply({ name: sub.contact_name, status: sub.status, submittedAt: draft?.submitted_at ?? null, details: { ...base, ...(draft?.details ?? {}) } });
}

export async function PUT(req: Request) {
  const t = await resolveLeaderToken(req, "account");
  if (!t) return reply({ error: BAD }, 401);
  if (Number(req.headers.get("content-length") ?? 0) > 65000) return reply({ error: "Too large." }, 413);
  const body = await req.json().catch(() => null);
  const parsed = draftSchema.safeParse(body?.details);
  if (!parsed.success) return reply({ error: "Could not read the details." }, 400);
  const admin = createAdminClient();
  const { data: sub } = await admin.from("retreat_submissions").select("status").eq("id", t.submissionId).single();
  if (!sub || sub.status !== "registration_approved") return reply({ error: "This listing can no longer be edited. It is with the team for review." }, 409);
  const { error } = await admin.from("listing_drafts").upsert({ submission_id: t.submissionId, details: parsed.data, updated_at: new Date().toISOString() }, { onConflict: "submission_id" });
  if (error) return reply({ error: "Could not save." }, 503);
  return reply({ ok: true, message: "Saved. Nothing is published." });
}
