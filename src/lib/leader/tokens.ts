import "server-only";
import { createHash, randomBytes } from "node:crypto";
import { createAdminClient } from "@/lib/supabase/admin";

export type LeaderPurpose = "account" | "membership";
const DAYS: Record<LeaderPurpose, number> = { account: 30, membership: 14 };

const hash = (t: string) => createHash("sha256").update(t).digest("hex");

/** Makes a new secure link token and revokes any earlier one of the same kind. The plain token is returned once and never stored. */
export async function createLeaderToken(submissionId: string, purpose: LeaderPurpose): Promise<string> {
  const admin = createAdminClient();
  await admin
    .from("leader_access_tokens")
    .update({ revoked_at: new Date().toISOString() })
    .eq("submission_id", submissionId)
    .eq("purpose", purpose)
    .is("revoked_at", null);
  const token = randomBytes(32).toString("hex");
  const { error } = await admin.from("leader_access_tokens").insert({
    submission_id: submissionId,
    purpose,
    token_hash: hash(token),
    expires_at: new Date(Date.now() + DAYS[purpose] * 86400000).toISOString(),
  });
  if (error) throw new Error("Could not create the secure link");
  return token;
}

export async function resolveLeaderToken(req: Request, purpose: LeaderPurpose): Promise<{ submissionId: string } | null> {
  const token = req.headers.get("authorization")?.replace(/^Bearer /, "") ?? "";
  if (!/^[a-f0-9]{64}$/.test(token)) return null;
  const { data } = await createAdminClient()
    .from("leader_access_tokens")
    .select("submission_id, expires_at, revoked_at, purpose")
    .eq("token_hash", hash(token))
    .maybeSingle();
  if (!data || data.purpose !== purpose || data.revoked_at || Date.parse(data.expires_at) <= Date.now()) return null;
  return { submissionId: data.submission_id };
}

export const PRIVATE_HEADERS = { "Cache-Control": "private, no-store", "Referrer-Policy": "no-referrer", "X-Robots-Tag": "noindex, nofollow" };
