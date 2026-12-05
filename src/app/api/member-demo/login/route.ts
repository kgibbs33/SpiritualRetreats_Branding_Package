import { randomBytes } from "node:crypto";
import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { getClientIp } from "@/lib/rate-limit";
import { memberDemoEnabled, sha } from "@/lib/member-demo/core";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
const reply = (d: unknown, s = 200) => NextResponse.json(d, { status: s, headers: { "Cache-Control": "no-store", "X-Robots-Tag": "noindex" } });
const hits = new Map<string, number[]>();

/**
 * DEMO sign-in. Creates a demo account (with ONE made-up listing) if the address is new, then makes a one-time login link.
 * No email is sent. The link is returned on screen only when MEMBER_DEMO_SHOW_LINK=true (preview). Real listings are never touched.
 */
export async function POST(request: Request) {
  if (!memberDemoEnabled()) return reply({ error: "Not found" }, 404);
  const ip = getClientIp(request);
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < 3600_000);
  if (recent.length >= 10) return reply({ error: "rate_limit" }, 429);
  hits.set(ip, [...recent, now]);
  const body = await request.json().catch(() => null);
  const email = String(body?.email ?? "").trim().toLowerCase();
  const kind = body?.kind === "venue" ? "venue" : "planner";
  if (body?.website || !/^[^@\s]{1,64}@[^@\s]{1,190}\.[^@\s]{2,}$/.test(email) || /[\r\n,;<>"]/.test(email)) return reply({ error: "invalid_email" }, 400);
  const db = createAdminClient();
  let { data: acct } = await db.from("member_demo_accounts").select("id").eq("email", email).maybeSingle();
  if (!acct) {
    const ins = await db.from("member_demo_accounts").insert({ email, kind }).select("id").single();
    if (ins.error || !ins.data) return reply({ error: "unavailable" }, 503);
    acct = ins.data;
    await db.from("member_demo_listings").insert({
      account_id: acct.id,
      title: kind === "venue" ? "Demo Venue (made up)" : "Demo Retreat (made up)",
      summary: "A made-up listing for testing. Edit me, then wait for admin approval.",
      dates_text: "12 to 18 September 2027",
      price_text: "EUR 1,450 per person",
    });
  }
  const token = randomBytes(32).toString("hex");
  const { error } = await db.from("member_demo_login_tokens").insert({ account_id: acct.id, token_hash: sha(token), expires_at: new Date(now + 15 * 60_000).toISOString() });
  if (error) return reply({ error: "unavailable" }, 503);
  const origin = new URL(request.url).origin;
  const link = `${origin}/api/member-demo/verify?token=${token}`;
  if (process.env.MEMBER_DEMO_SHOW_LINK === "true") return reply({ ok: true, demoLink: link });
  return reply({ ok: true, note: "No email sender is set up yet." });
}
