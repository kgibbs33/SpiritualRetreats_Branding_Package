import { createAdminClient } from "@/lib/supabase/admin";

import { FOUNDING_LIMIT, FOUNDING_DEADLINE_ISO, isFoundingEligible } from "@/lib/membership";
export { FOUNDING_LIMIT, FOUNDING_DEADLINE_ISO };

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

/** This registration's rank by registration date and whether it gets free Founding Bronze. Rejected registrations do not use up a place. */
export async function getFoundingEligibility(submissionId: string): Promise<{ eligible: boolean; rank: number }> {
  const admin = createAdminClient();
  const { data: me } = await admin.from("retreat_submissions").select("created_at").eq("id", submissionId).single();
  if (!me) return { eligible: false, rank: 0 };
  const { count } = await admin
    .from("retreat_submissions")
    .select("id", { count: "exact", head: true })
    .lt("created_at", FOUNDING_DEADLINE_ISO)
    .neq("status", "rejected")
    .lte("created_at", me.created_at);
  const rank = count ?? 0;
  return { eligible: isFoundingEligible(rank, me.created_at), rank };
}
