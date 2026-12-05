import "server-only";
import { createHash, createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { createAdminClient } from "@/lib/supabase/admin";

export const MEMBER_COOKIE = "member_demo_session";
const TTL_MS = 8 * 60 * 60 * 1000;
export const FIELDS = ["title", "summary", "dates_text", "price_text"] as const;
export type Field = (typeof FIELDS)[number];
export const FIELD_LABELS: Record<Field, string> = { title: "Title", summary: "Description", dates_text: "Dates", price_text: "Price" };
export const MAX_LEN: Record<Field, number> = { title: 120, summary: 2000, dates_text: 120, price_text: 120 };

/** Demo accounts only exist when explicitly turned on (preview). Production leaves this off. */
export const memberDemoEnabled = () => process.env.MEMBER_DEMO_ENABLED === "true";
export const sha = (s: string) => createHash("sha256").update(s).digest("hex");

const secret = () => process.env.SESSION_SECRET?.trim() ?? "";

export function signMember(accountId: string, now = Date.now()): string {
  const payload = Buffer.from(JSON.stringify({ v: "m1", uid: accountId, exp: now + TTL_MS })).toString("base64url");
  return `${payload}.${createHmac("sha256", secret()).update(payload).digest("base64url")}`;
}

export function verifyMember(token: string): string | null {
  if (!secret()) return null;
  const dot = token.indexOf(".");
  if (dot <= 0) return null;
  const payload = token.slice(0, dot);
  const a = Buffer.from(token.slice(dot + 1));
  const b = Buffer.from(createHmac("sha256", secret()).update(payload).digest("base64url"));
  if (a.length !== b.length || !timingSafeEqual(a, b)) return null;
  try {
    const { v, uid, exp } = JSON.parse(Buffer.from(payload, "base64url").toString("utf8"));
    if (v !== "m1" || typeof uid !== "string" || typeof exp !== "number" || Date.now() >= exp) return null;
    return uid;
  } catch {
    return null;
  }
}

export async function getMember(): Promise<{ id: string; email: string; kind: string } | null> {
  if (!memberDemoEnabled()) return null;
  const uid = verifyMember((await cookies()).get(MEMBER_COOKIE)?.value ?? "");
  if (!uid) return null;
  const { data } = await createAdminClient().from("member_demo_accounts").select("id,email,kind").eq("id", uid).maybeSingle();
  return data ?? null;
}

export function cleanFields(input: Record<string, unknown>): Partial<Record<Field, string>> {
  const out: Partial<Record<Field, string>> = {};
  for (const f of FIELDS) {
    const v = input[f];
    if (typeof v === "string") out[f] = v.replace(/\r/g, "").trim().slice(0, MAX_LEN[f]);
  }
  return out;
}
