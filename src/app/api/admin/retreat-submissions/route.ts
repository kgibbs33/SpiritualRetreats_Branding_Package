import { NextResponse } from "next/server";

import { getAdminSession } from "@/lib/admin/auth";
import { getReviewTargetWorkingDays } from "@/lib/admin/settings";
import { addWorkingDays } from "@/lib/admin/working-days";
import { createAdminClient } from "@/lib/supabase/admin";
import { cleanProfile } from "@/lib/leader/profile-labels";

export const runtime = "nodejs";

export async function GET(request: Request) {
  if (!(await getAdminSession())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const status = searchParams.get("status") ?? "all";
  const page = Math.max(1, parseInt(searchParams.get("page") ?? "1", 10));
  const limit = 20;
  const from = (page - 1) * limit;

  const admin = createAdminClient();
  let query = admin
    .from("retreat_submissions")
    .select("*", { count: "exact" })
    .order("created_at", { ascending: false })
    .range(from, from + limit - 1);

  if (status !== "all") {
    query = query.eq("status", status);
  }

  const { data, count, error } = await query;
  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  // Review target: N working days (Mon-Fri, UK) from submission. Paused while we wait for information.
  const days = await getReviewTargetWorkingDays();
  const now = Date.now();
  const ids = (data ?? []).map((r) => r.id);
  const { data: drafts } = ids.length ? await admin.from("listing_drafts").select("submission_id, details").in("submission_id", ids) : { data: [] as { submission_id: string; details: unknown }[] };
  const profiles = new Map((drafts ?? []).map((d) => [d.submission_id, cleanProfile(d.details)]));
  const rows = (data ?? []).map((r) => {
    const open = r.status === "pending" || r.status === "registration_approved";
    const start = new Date(r.review_clock_started_at ?? r.created_at);
    const due = r.status === "pending" ? addWorkingDays(start, days) : null;
    return {
      ...r,
      listing_profile: profiles.get(r.id) ?? {},
      review_due_at: due ? due.toISOString() : null,
      review_overdue: !!due && open && due.getTime() < now,
      review_clock_paused: r.status === "awaiting_info",
    };
  });

  return NextResponse.json({ data: rows, total: count ?? 0, page, limit, review_target_days: days });
}
