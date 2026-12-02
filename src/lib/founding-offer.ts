import { createAdminClient } from "@/lib/supabase/admin";

export const FOUNDING_LIMIT = 500;
/** Registrations up to the end of 31 December 2026 (UTC) count; eligibility goes by registration date, not approval date (Leader Terms 5.8). */
export const FOUNDING_DEADLINE_ISO = "2027-01-01T00:00:00Z";

export async function getFoundingStatus(): Promise<{ limit: number; registered: number; placesLeft: number; open: boolean }> {
  const { count } = await createAdminClient()
    .from("retreat_submissions")
    .select("id", { count: "exact", head: true })
    .lt("created_at", FOUNDING_DEADLINE_ISO)
    .neq("status", "rejected");
  const registered = count ?? 0;
  const placesLeft = Math.max(0, FOUNDING_LIMIT - registered);
  return { limit: FOUNDING_LIMIT, registered, placesLeft, open: placesLeft > 0 && Date.now() < Date.parse(FOUNDING_DEADLINE_ISO) };
}
