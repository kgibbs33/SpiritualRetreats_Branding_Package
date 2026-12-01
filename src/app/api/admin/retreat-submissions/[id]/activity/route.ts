import { NextResponse } from "next/server";

import { getAdminSession } from "@/lib/admin/auth";
import { createAdminClient } from "@/lib/supabase/admin";

export const runtime = "nodejs";

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!(await getAdminSession())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { id } = await params;
  const { data, error } = await createAdminClient()
    .from("admin_audit_log")
    .select("id, admin_name, action, from_status, to_status, note, created_at")
    .eq("entity_type", "retreat_submission")
    .eq("entity_id", id)
    .order("created_at", { ascending: false })
    .limit(50);
  if (error) return NextResponse.json({ error: "Could not load activity." }, { status: 500 });
  return NextResponse.json({ data });
}
