import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { MEMBER_COOKIE, memberDemoEnabled, sha, signMember } from "@/lib/member-demo/core";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  if (!memberDemoEnabled()) return NextResponse.json({ error: "Not found" }, { status: 404 });
  const url = new URL(request.url);
  const token = url.searchParams.get("token") ?? "";
  const bad = NextResponse.redirect(new URL("/account?error=link", url.origin), 303);
  if (!/^[a-f0-9]{64}$/.test(token)) return bad;
  const db = createAdminClient();
  const { data } = await db.from("member_demo_login_tokens").select("id,account_id,expires_at,used_at").eq("token_hash", sha(token)).maybeSingle();
  if (!data || data.used_at || Date.parse(data.expires_at) <= Date.now()) return bad;
  // One use only: claim the token first.
  const { data: claimed } = await db.from("member_demo_login_tokens").update({ used_at: new Date().toISOString() }).eq("id", data.id).is("used_at", null).select("id");
  if (!claimed?.length) return bad;
  const res = NextResponse.redirect(new URL("/account/dashboard", url.origin), 303);
  res.cookies.set(MEMBER_COOKIE, signMember(data.account_id), { httpOnly: true, secure: true, sameSite: "lax", path: "/", maxAge: 8 * 3600 });
  res.headers.set("Referrer-Policy", "no-referrer");
  return res;
}
