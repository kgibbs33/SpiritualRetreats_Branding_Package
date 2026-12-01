import { NextResponse } from "next/server";
import { cookies } from "next/headers";

import { signAdminSession, ADMIN_COOKIE } from "@/lib/admin/auth";
import { verifyPasswordHash } from "@/lib/admin/passwords";
import { createAdminClient } from "@/lib/supabase/admin";
import { checkRateLimit } from "@/lib/rate-limit";

export const runtime = "nodejs";

// Fixed hash so an unknown email takes as long as a wrong password.
const DUMMY_HASH = "scrypt$00000000000000000000000000000000$" + "00".repeat(64);

export async function POST(request: Request) {
  const rl = checkRateLimit(request, "api:admin-auth");
  if (!rl.ok) {
    return NextResponse.json(
      { error: "Too many attempts. Please try again later." },
      { status: 429, headers: { "Retry-After": String(rl.retryAfterSec) } }
    );
  }

  const body = await request.json().catch(() => ({}));
  const email: string = String(body?.email ?? "").trim().toLowerCase();
  const password: string = String(body?.password ?? "");
  if (!email || !password) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const admin = createAdminClient();
  const { data: user } = await admin
    .from("admin_users")
    .select("id, password_hash, active")
    .eq("email", email)
    .maybeSingle();

  const ok = verifyPasswordHash(password, user?.password_hash ?? DUMMY_HASH);
  if (!user || !user.active || !ok) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  await admin.from("admin_users").update({ last_login_at: new Date().toISOString() }).eq("id", user.id);

  const cookieStore = await cookies();
  cookieStore.set(ADMIN_COOKIE, signAdminSession(user.id), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 8,
  });

  return NextResponse.json({ ok: true });
}

export async function DELETE() {
  const cookieStore = await cookies();
  cookieStore.delete(ADMIN_COOKIE);
  return NextResponse.json({ ok: true });
}
