import { NextResponse } from "next/server";
import { randomUUID } from "node:crypto";
import { createAdminClient } from "@/lib/supabase/admin";
import { DOC_TYPES, hashToken } from "@/lib/verification";

export const runtime = "nodejs";
const MAX = 10 * 1024 * 1024;
const OK = ["application/pdf", "image/jpeg", "image/png", "image/webp"];

/** Secure verification upload. The secure link token is sent in the Authorization header; files go to a private bucket. */
export async function POST(request: Request) {
  if (process.env.VERIFICATION_UPLOADS_ENABLED !== "1") return NextResponse.json({ error: "Document upload is not open yet. We will contact you when it is." }, { status: 503 });
  const token = (request.headers.get("authorization") ?? "").replace(/^Bearer\s+/i, "");
  if (token.length < 32) return NextResponse.json({ error: "This link is not valid." }, { status: 401 });
  const admin = createAdminClient();
  const { data: v } = await admin.from("professional_verifications").select("id,status,token_expires_at").eq("token_hash", hashToken(token)).maybeSingle();
  if (!v || (v.token_expires_at && new Date(v.token_expires_at) < new Date())) return NextResponse.json({ error: "This link has expired. Please ask us for a new one." }, { status: 401 });
  if (v.status === "verified") return NextResponse.json({ error: "Verification is already complete." }, { status: 409 });
  const form = await request.formData().catch(() => null);
  const file = form?.get("file"); const docType = String(form?.get("docType") ?? "");
  if (!(file instanceof File) || !(DOC_TYPES as readonly string[]).includes(docType)) return NextResponse.json({ error: "Choose a document type and a file." }, { status: 400 });
  if (file.size > MAX || file.size === 0) return NextResponse.json({ error: "Files must be under 10 MB." }, { status: 400 });
  if (!OK.includes(file.type)) return NextResponse.json({ error: "Please upload a PDF, JPG, PNG or WebP file." }, { status: 400 });
  const ext = file.type === "application/pdf" ? "pdf" : file.type.split("/")[1];
  const path = `${v.id}/${randomUUID()}.${ext}`;
  const { error: upErr } = await admin.storage.from("verification-docs").upload(path, Buffer.from(await file.arrayBuffer()), { contentType: file.type, upsert: false });
  if (upErr) return NextResponse.json({ error: "Upload failed. Please try again." }, { status: 500 });
  await admin.from("verification_documents").insert({ verification_id: v.id, doc_type: docType, storage_path: path, filename: file.name.slice(0, 200), mime_type: file.type, byte_size: file.size });
  await admin.from("professional_verifications").update({ status: "submitted", updated_at: new Date().toISOString() }).eq("id", v.id).neq("status", "verified");
  return NextResponse.json({ ok: true });
}
