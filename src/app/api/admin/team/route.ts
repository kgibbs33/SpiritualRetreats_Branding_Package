import { NextResponse } from "next/server";

import { getAdminIdentity } from "@/lib/admin/auth";
import { logAdminAction } from "@/lib/admin/audit";
import { hashPassword } from "@/lib/admin/passwords";
import { createAdminClient } from "@/lib/supabase/admin";

export const runtime = "nodejs";

export async function GET() {
  const who = await getAdminIdentity();
  if (!who) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const admin = createAdminClient();
  const [users, log] = await Promise.all([
    admin
      .from("admin_users")
      .select("id, email, display_name, role, active, created_at, last_login_at")
      .order("created_at", { ascending: true }),
    admin
      .from("admin_audit_log")
      .select("id, admin_name, action, entity_type, entity_id, from_status, to_status, note, created_at")
      .order("created_at", { ascending: false })
      .limit(100),
  ]);
  return NextResponse.json({ me: who, users: users.data ?? [], log: log.data ?? [] });
}

/** Owners add team members (own email + starting password) or switch accounts on/off. */
export async function POST(request: Request) {
  const who = await getAdminIdentity();
  if (!who) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (who.role !== "owner") return NextResponse.json({ error: "Only an owner can manage the team." }, { status: 403 });

  const body = await request.json().catch(() => ({}));
  const admin = createAdminClient();

  if (body?.action === "add") {
    const email = String(body.email ?? "").trim().toLowerCase();
    const name = String(body.display_name ?? "").trim().slice(0, 80);
    const password = String(body.password ?? "");
    const role = body.role === "owner" ? "owner" : "reviewer";
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email) || !name) {
      return NextResponse.json({ error: "Enter a name and a valid email." }, { status: 400 });
    }
    if (password.length < 12) {
      return NextResponse.json({ error: "Starting password must be at least 12 characters." }, { status: 400 });
    }
    const { data, error } = await admin
      .from("admin_users")
      .insert({ email, display_name: name, role, password_hash: hashPassword(password), must_change_password: true })
      .select("id")
      .single();
    if (error) {
      return NextResponse.json({ error: error.code === "23505" ? "That email already has an account." : "Could not add the user." }, { status: 400 });
    }
    await logAdminAction(who, { action: "add_admin_user", entityType: "admin_user", entityId: data.id, note: `${name} (${role})` });
    return NextResponse.json({ ok: true });
  }

  if (body?.action === "set_active") {
    const id = String(body.id ?? "");
    const active = !!body.active;
    if (id === who.id) return NextResponse.json({ error: "You cannot switch off your own account." }, { status: 400 });
    const { error } = await admin.from("admin_users").update({ active }).eq("id", id);
    if (error) return NextResponse.json({ error: "Update failed." }, { status: 500 });
    await logAdminAction(who, { action: active ? "enable_admin_user" : "disable_admin_user", entityType: "admin_user", entityId: id });
    return NextResponse.json({ ok: true });
  }

  return NextResponse.json({ error: "Unknown action" }, { status: 400 });
}
