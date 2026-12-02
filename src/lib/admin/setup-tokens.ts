import "server-only";
import { createHash, randomBytes } from "node:crypto";
import { createAdminClient } from "@/lib/supabase/admin";

const hash = (t: string) => createHash("sha256").update(t).digest("hex");
const TTL_MS = 72 * 3600 * 1000;

/** New one-time set-password token; older unused ones for the same user stop working. Plain token is returned once, never stored. */
export async function createSetupToken(adminUserId: string): Promise<string> {
  const admin = createAdminClient();
  await admin.from("admin_setup_tokens").update({ revoked_at: new Date().toISOString() }).eq("admin_user_id", adminUserId).is("used_at", null).is("revoked_at", null);
  const token = randomBytes(32).toString("hex");
  const { error } = await admin.from("admin_setup_tokens").insert({ admin_user_id: adminUserId, token_hash: hash(token), expires_at: new Date(Date.now() + TTL_MS).toISOString() });
  if (error) throw new Error("Could not create the link");
  return token;
}

/** Atomically spends a valid token and returns the user id, or null. */
export async function spendSetupToken(token: string): Promise<string | null> {
  if (!/^[a-f0-9]{64}$/.test(token)) return null;
  const { data } = await createAdminClient()
    .from("admin_setup_tokens")
    .update({ used_at: new Date().toISOString() })
    .eq("token_hash", hash(token))
    .is("used_at", null)
    .is("revoked_at", null)
    .gt("expires_at", new Date().toISOString())
    .select("admin_user_id")
    .maybeSingle();
  return data?.admin_user_id ?? null;
}
