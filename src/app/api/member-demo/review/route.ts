import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { getAdminIdentity } from "@/lib/admin/auth";
import { logAdminAction } from "@/lib/admin/audit";
import { FIELDS, memberDemoEnabled } from "@/lib/member-demo/core";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
const reply = (d: unknown, s = 200) => NextResponse.json(d, { status: s, headers: { "Cache-Control": "no-store" } });

/** Admin approves or rejects a pending member change. Only the demo listing table is ever updated. */
export async function POST(request: Request) {
  if (!memberDemoEnabled()) return reply({ error: "Not found" }, 404);
  const admin = await getAdminIdentity();
  if (!admin) return reply({ error: "not_signed_in" }, 401);
  const body = await request.json().catch(() => null);
  const id = String(body?.id ?? "");
  const decision = body?.decision === "approve" ? "approve" : body?.decision === "reject" ? "reject" : null;
  const note = typeof body?.note === "string" ? body.note.trim().slice(0, 500) : "";
  if (!/^[0-9a-f-]{36}$/.test(id) || !decision) return reply({ error: "invalid" }, 400);
  const db = createAdminClient();
  const { data: ch } = await db.from("member_demo_changes").select("*").eq("id", id).maybeSingle();
  if (!ch || ch.status !== "pending") return reply({ error: "not_pending" }, 409);
  // Claim first, so two admins cannot decide the same change.
  const { data: claimed } = await db.from("member_demo_changes")
    .update({ status: decision === "approve" ? "approved" : "rejected", admin_note: note || null, reviewed_by_name: admin.name, reviewed_at: new Date().toISOString() })
    .eq("id", id).eq("status", "pending").select("id");
  if (!claimed?.length) return reply({ error: "not_pending" }, 409);
  if (decision === "approve") {
    const patch: Record<string, string> = {};
    for (const f of FIELDS) if (ch.changes?.[f]?.new !== undefined) patch[f] = ch.changes[f].new;
    await db.from("member_demo_listings").update({ ...patch, updated_at: new Date().toISOString() }).eq("id", ch.listing_id);
  }
  await logAdminAction(admin, { action: decision === "approve" ? "member_demo_change_approved" : "member_demo_change_rejected", entityType: "member_demo_change", entityId: id, fromStatus: "pending", toStatus: decision === "approve" ? "approved" : "rejected", note: note || null });
  return reply({ ok: true });
}
