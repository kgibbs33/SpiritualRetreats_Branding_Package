import { NextResponse } from "next/server";

import { getAdminIdentity } from "@/lib/admin/auth";
import { logAdminAction } from "@/lib/admin/audit";
import { createSetupToken } from "@/lib/admin/setup-tokens";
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

  const origin = new URL(request.url).origin;
  // No password is ever typed by an owner. The account starts with an unusable password and the person sets their own through a one-time link.
  if (body?.action === "add") {
    const email = String(body.email ?? "").trim().toLowerCase();
    const name = String(body.display_name ?? "").trim().slice(0, 80);
    const role = body.role === "owner" ? "owner" : "reviewer";
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email) || !name) {
      return NextResponse.json({ error: "Enter a name and a valid email." }, { status: 400 });
    }
    const { data, error } = await admin
      .from("admin_users")
      .insert({ email, display_name: name, role, password_hash: "!", must_change_password: true })
      .select("id")
      .single();
    if (error) {
      return NextResponse.json({ error: error.code === "23505" ? "That email already has an account." : "Could not add the user." }, { status: 400 });
    }
    await logAdminAction(who, { action: "add_admin_user", entityType: "admin_user", entityId: data.id, note: `${name} (${role})` });
    const token = await createSetupToken(data.id);
    return NextResponse.json({ ok: true, setupLink: `${origin}/admin/set-password#${token}` });
  }

  if (body?.action === "setup_link") {
    const id = String(body.id ?? "");
    const { data: u } = await admin.from("admin_users").select("id, display_name").eq("id", id).maybeSingle();
    if (!u) return NextResponse.json({ error: "Not found." }, { status: 404 });
    const token = await createSetupToken(u.id);
    await logAdminAction(who, { action: "admin_setup_link", entityType: "admin_user", entityId: u.id, note: u.display_name });
    return NextResponse.json({ ok: true, setupLink: `${origin}/admin/set-password#${token}` });
  }

  if (body?.action === "change_email") {
    const id = String(body.id ?? "");
    const email = String(body.email ?? "").trim().toLowerCase();
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return NextResponse.json({ error: "Enter a valid email." }, { status: 400 });
    const { data: u } = await admin.from("admin_users").select("email").eq("id", id).maybeSingle();
    if (!u) return NextResponse.json({ error: "Not found." }, { status: 404 });
    const { error } = await admin.from("admin_users").update({ email }).eq("id", id);
    if (error) return NextResponse.json({ error: error.code === "23505" ? "That email already has an account." : "Update failed." }, { status: 400 });
    await logAdminAction(who, { action: "change_admin_email", entityType: "admin_user", entityId: id, note: `${u.email} to ${email}` });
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
