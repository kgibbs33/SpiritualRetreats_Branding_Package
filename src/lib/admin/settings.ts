import { createAdminClient } from "@/lib/supabase/admin";

export async function getReviewTargetWorkingDays(): Promise<number> {
  const { data } = await createAdminClient()
    .from("app_settings")
    .select("value")
    .eq("key", "review_target_working_days")
    .maybeSingle();
  const n = Number.parseInt(data?.value ?? "", 10);
  return Number.isFinite(n) && n > 0 && n <= 60 ? n : 5;
}
