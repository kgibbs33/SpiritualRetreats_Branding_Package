import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { createHmac, timingSafeEqual } from "node:crypto";

import { createAdminClient } from "@/lib/supabase/admin";

export const ADMIN_COOKIE = "admin_session";

const SESSION_TTL_MS = 8 * 60 * 60 * 1000;

export type AdminIdentity = {
  id: string;
  name: string;
  email: string;
  role: "owner" | "reviewer";
};

function getSessionSecret(): string {
  return process.env.SESSION_SECRET?.trim() ?? "";
}

/** Session cookie v2: names the individual admin user. */
export function signAdminSession(userId: string, now = Date.now()): string {
  const payload = Buffer.from(
    JSON.stringify({ v: 2, uid: userId, iat: now, exp: now + SESSION_TTL_MS })
  ).toString("base64url");
  const sig = createHmac("sha256", getSessionSecret()).update(payload).digest("base64url");
  return `${payload}.${sig}`;
}

/** Returns the user id from a valid, unexpired v2 token, else null. Old shared-password (v1) sessions are rejected. */
export function verifyAdminSessionToken(token: string): string | null {
  const secret = getSessionSecret();
  if (!secret) return null;
  const dot = token.indexOf(".");
  if (dot <= 0) return null;
  const payload = token.slice(0, dot);
  const sig = token.slice(dot + 1);
  const expected = createHmac("sha256", secret).update(payload).digest("base64url");
  const a = Buffer.from(sig);
  const b = Buffer.from(expected);
  if (a.length !== b.length) return null;
  if (!timingSafeEqual(a, b)) return null;
  try {
    const { v, uid, exp } = JSON.parse(Buffer.from(payload, "base64url").toString("utf8"));
    if (v !== 2 || typeof uid !== "string" || typeof exp !== "number" || Date.now() >= exp) return null;
    return uid;
  } catch {
    return null;
  }
}

/** Who is signed in. Looks the user up every time so a deactivated person loses access at once. */
export async function getAdminIdentity(): Promise<AdminIdentity | null> {
  const cookieStore = await cookies();
  const uid = verifyAdminSessionToken(cookieStore.get(ADMIN_COOKIE)?.value ?? "");
  if (!uid) return null;
  const { data } = await createAdminClient()
    .from("admin_users")
    .select("id, display_name, email, role, active")
    .eq("id", uid)
    .maybeSingle();
  if (!data || !data.active) return null;
  return { id: data.id, name: data.display_name, email: data.email, role: data.role };
}

export async function getAdminSession(): Promise<boolean> {
  return (await getAdminIdentity()) !== null;
}

export async function requireAdminSession(): Promise<void> {
  if (!(await getAdminSession())) {
    redirect("/admin/login");
  }
}
