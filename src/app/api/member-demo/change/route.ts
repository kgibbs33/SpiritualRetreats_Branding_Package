import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { FIELDS, cleanFields, getMember } from "@/lib/member-demo/core";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
const reply = (d: unknown, s = 200) => NextResponse.json(d, { status: s, headers: { "Cache-Control": "no-store" } });

/** Saves an edit as a PENDING change. The public (demo) listing does not change until an admin approves. */
export async function POST(request: Request) {
  const member = await getMember();
  if (!member) return reply({ error: "not_signed_in" }, 401);
  const body = await request.json().catch(() => null);
  if (!body) return reply({ error: "invalid" }, 400);
  const clean = cleanFields(body);
  const db = createAdminClient();
  // Ownership: only this member's own listing, looked up by account, never by an id from the browser.
  const { data: listing } = await db.from("member_demo_listings").select("*").eq("account_id", member.id).limit(1).maybeSingle();
  if (!listing) return reply({ error: "no_listing" }, 404);
  const changes: Record<string, { old: string; new: string }> = {};
  for (const f of FIELDS) {
    const next = clean[f];
    if (next !== undefined && next !== listing[f]) {
      if (f === "title" && !next) return reply({ error: "title_required" }, 400);
      changes[f] = { old: listing[f], new: next };
    }
  }
  if (!Object.keys(changes).length) return reply({ error: "no_changes" }, 400);
  const { count } = await db.from("member_demo_changes").select("id", { count: "exact", head: true }).eq("listing_id", listing.id).eq("status", "pending");
  if ((count ?? 0) >= 1) {
    // Replace the open request, so there is only ever one waiting change per listing.
    await db.from("member_demo_changes").delete().eq("listing_id", listing.id).eq("status", "pending");
  }
  const { error } = await db.from("member_demo_changes").insert({ listing_id: listing.id, account_id: member.id, changes });
  if (error) return reply({ error: "unavailable" }, 503);
  return reply({ ok: true });
}
