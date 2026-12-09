import { NextResponse } from "next/server";
import { getAdminIdentity } from "@/lib/admin/auth";
import { logAdminAction } from "@/lib/admin/audit";
import { createAdminClient } from "@/lib/supabase/admin";
import { requestVerification, type SubjectType } from "@/lib/verification";

export const runtime = "nodejs";
const SUBJECTS = ["retreat_leader", "venue", "facilitator"];

/** List requests with their documents (short-lived signed links, admins only). */
export async function GET() {
  const who = await getAdminIdentity();
  if (!who) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const admin = createAdminClient();
  const { data: rows } = await admin.from("professional_verifications").select("id,subject_type,subject_id,contact_email,status,admin_notes,verified_by_name,verified_at,created_at").order("created_at", { ascending: false }).limit(200);
  const ids = (rows ?? []).map((r) => r.id);
  const { data: docs } = ids.length ? await admin.from("verification_documents").select("id,verification_id,doc_type,storage_path,filename,byte_size,created_at").in("verification_id", ids) : { data: [] };
  const withUrls = await Promise.all((docs ?? []).map(async (d) => {
    const { data } = await admin.storage.from("verification-docs").createSignedUrl(d.storage_path, 300);
    return { id: d.id, verification_id: d.verification_id, doc_type: d.doc_type, filename: d.filename, byte_size: d.byte_size, created_at: d.created_at, url: data?.signedUrl ?? null };
  }));
  return NextResponse.json({ verifications: (rows ?? []).map((r) => ({ ...r, documents: withUrls.filter((d) => d.verification_id === r.id) })) });
}

/** Create a request (or a fresh upload link) for a retreat leader, venue or facilitator. */
export async function POST(request: Request) {
  const who = await getAdminIdentity();
  if (!who) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const b = await request.json().catch(() => ({}));
  if (!SUBJECTS.includes(b.subjectType) || typeof b.subjectId !== "string" || !/^[0-9a-f-]{36}$/i.test(b.subjectId)) return NextResponse.json({ error: "Choose a type and a valid ID." }, { status: 400 });
  const r = await requestVerification(b.subjectType as SubjectType, b.subjectId, typeof b.email === "string" ? b.email : null);
  await logAdminAction(who, { action: "verification_requested", entityType: b.subjectType, entityId: b.subjectId, note: null });
  return NextResponse.json({ ok: true, id: r.id, status: r.status, uploadUrl: `${new URL(request.url).origin}/verify#${r.token}` });
}

/** Mark verified, ask for more evidence, or reject. */
export async function PATCH(request: Request) {
  const who = await getAdminIdentity();
  if (!who) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const b = await request.json().catch(() => ({}));
  const status = b.status as string;
  if (!["verified", "more_info", "rejected"].includes(status) || typeof b.id !== "string") return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  const note = typeof b.note === "string" ? b.note.trim().slice(0, 2000) : "";
  if (status !== "verified" && !note) return NextResponse.json({ error: "Please add a note." }, { status: 400 });
  const patch: Record<string, unknown> = { status, updated_at: new Date().toISOString(), admin_notes: note || null };
  if (status === "verified") { patch.verified_by_name = who.name; patch.verified_at = new Date().toISOString(); }
  const admin = createAdminClient();
  const { error } = await admin.from("professional_verifications").update(patch).eq("id", b.id);
  if (error) return NextResponse.json({ error: "Update failed." }, { status: 500 });
  await logAdminAction(who, { action: `verification_${status}`, entityType: "professional_verification", entityId: b.id, note: note || null });
  return NextResponse.json({ ok: true });
}

/** Remove one uploaded document (file and record). Admins only. */
export async function DELETE(request: Request) {
  const who = await getAdminIdentity();
  if (!who) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const b = await request.json().catch(() => ({}));
  if (typeof b.documentId !== "string") return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  const admin = createAdminClient();
  const { data: d } = await admin.from("verification_documents").select("id,storage_path,verification_id").eq("id", b.documentId).maybeSingle();
  if (!d) return NextResponse.json({ error: "Not found." }, { status: 404 });
  const { error: sErr } = await admin.storage.from("verification-docs").remove([d.storage_path]);
  if (sErr) return NextResponse.json({ error: "Could not remove the file." }, { status: 500 });
  await admin.from("verification_documents").delete().eq("id", d.id);
  await logAdminAction(who, { action: "verification_document_removed", entityType: "professional_verification", entityId: d.verification_id, note: null });
  return NextResponse.json({ ok: true });
}
