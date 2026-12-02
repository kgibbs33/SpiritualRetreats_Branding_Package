import { NextResponse } from "next/server";
import { hashPassword } from "@/lib/admin/passwords";
import { spendSetupToken } from "@/lib/admin/setup-tokens";
import { checkRateLimit } from "@/lib/rate-limit";
import { createAdminClient } from "@/lib/supabase/admin";

export const runtime = "nodejs";
const H = { "Cache-Control": "private, no-store" };

export async function POST(request: Request) {
  const rl = checkRateLimit(request, "api:admin-set-password");
  if (!rl.ok) return NextResponse.json({ error: "Too many attempts. Please try again later." }, { status: 429, headers: H });
  const body = await request.json().catch(() => ({}));
  const password = String(body?.password ?? "");
  if (password.length < 12 || password.length > 200) return NextResponse.json({ error: "Use at least 12 characters." }, { status: 400, headers: H });
  const uid = await spendSetupToken(String(body?.token ?? ""));
  if (!uid) return NextResponse.json({ error: "This link is invalid, expired or already used. Ask for a new one." }, { status: 400, headers: H });
  const { error } = await createAdminClient().from("admin_users").update({ password_hash: hashPassword(password), must_change_password: false }).eq("id", uid);
  if (error) return NextResponse.json({ error: "Could not save the password. Ask for a new link." }, { status: 500, headers: H });
  await createAdminClient().from("admin_audit_log").insert({ admin_user_id: uid, admin_name: "Team member", action: "set_password", entity_type: "admin_user", entity_id: uid });
  return NextResponse.json({ ok: true }, { headers: H });
}
